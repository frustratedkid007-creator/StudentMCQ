"""
Main web scraper for competitive exam websites
"""
import os
import time
import logging
import asyncio
from typing import List, Dict, Optional, Set
from urllib.parse import urljoin, urlparse
import requests
from bs4 import BeautifulSoup
import aiohttp

try:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.chrome.options import Options
    from webdriver_manager.chrome import ChromeDriverManager
    SELENIUM_AVAILABLE = True
except ImportError:
    SELENIUM_AVAILABLE = False
    logging.warning("Selenium not available. Install selenium and webdriver-manager for dynamic content scraping.")

from config import WEBSITES, SCRAPER_CONFIG, CSV_DIR
from utils import (
    get_random_user_agent, get_random_delay, clean_text,
    is_pdf_url, is_valid_exam_url, extract_exam_metadata_from_url,
    save_to_csv, ProgressTracker, retry_on_failure
)
from pdf_extractor import PDFExtractor

logger = logging.getLogger(__name__)

class WebScraper:
    """Main web scraper for exam websites."""
    
    def __init__(self, use_selenium: bool = True):
        self.use_selenium = use_selenium and SELENIUM_AVAILABLE
        self.session = requests.Session()
        self.visited_urls: Set[str] = set()
        self.pdf_extractor = PDFExtractor()
        self.driver = None
        
        if self.use_selenium:
            self._setup_selenium()
    
    def _setup_selenium(self):
        """Setup Selenium WebDriver."""
        try:
            chrome_options = Options()
            if SCRAPER_CONFIG["headless"]:
                chrome_options.add_argument("--headless")
            
            chrome_options.add_argument("--no-sandbox")
            chrome_options.add_argument("--disable-dev-shm-usage")
            chrome_options.add_argument("--disable-gpu")
            chrome_options.add_argument("--window-size=1920,1080")
            chrome_options.add_argument(f"--user-agent={get_random_user_agent()}")
            
            self.driver = webdriver.Chrome(
                service=webdriver.chrome.service.Service(ChromeDriverManager().install()),
                options=chrome_options
            )
            self.driver.implicitly_wait(10)
            
            logger.info("Selenium WebDriver initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize Selenium: {e}")
            self.use_selenium = False
    
    def __del__(self):
        """Cleanup resources."""
        if hasattr(self, 'driver') and self.driver:
            self.driver.quit()
        if hasattr(self, 'session'):
            self.session.close()
    
    @retry_on_failure(max_retries=3)
    def get_page_content(self, url: str, use_selenium: bool = False) -> Optional[BeautifulSoup]:
        """Get page content using requests or Selenium."""
        if url in self.visited_urls:
            logger.debug(f"URL already visited: {url}")
            return None
        
        self.visited_urls.add(url)
        
        try:
            if use_selenium and self.use_selenium and self.driver:
                return self._get_content_selenium(url)
            else:
                return self._get_content_requests(url)
                
        except Exception as e:
            logger.error(f"Failed to get content from {url}: {e}")
            return None
    
    def _get_content_requests(self, url: str) -> Optional[BeautifulSoup]:
        """Get content using requests library."""
        headers = {
            'User-Agent': get_random_user_agent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
        }
        
        response = self.session.get(
            url, 
            headers=headers, 
            timeout=SCRAPER_CONFIG["timeout"],
            allow_redirects=True
        )
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        logger.info(f"Successfully fetched {url} ({len(response.content)} bytes)")
        return soup
    
    def _get_content_selenium(self, url: str) -> Optional[BeautifulSoup]:
        """Get content using Selenium WebDriver."""
        self.driver.get(url)
        
        # Wait for page to load
        WebDriverWait(self.driver, 10).until(
            EC.presence_of_element_located((By.TAG_NAME, "body"))
        )
        
        # Handle any popups or modals
        self._handle_popups()
        
        # Get page source
        page_source = self.driver.page_source
        soup = BeautifulSoup(page_source, 'html.parser')
        
        logger.info(f"Successfully fetched {url} with Selenium ({len(page_source)} bytes)")
        return soup
    
    def _handle_popups(self):
        """Handle common popups and modals."""
        popup_selectors = [
            "button[class*='close']",
            "button[class*='dismiss']", 
            ".modal-close",
            ".popup-close",
            "[aria-label='Close']"
        ]
        
        for selector in popup_selectors:
            try:
                elements = self.driver.find_elements(By.CSS_SELECTOR, selector)
                for element in elements:
                    if element.is_displayed():
                        element.click()
                        time.sleep(0.5)
                        break
            except Exception:
                continue
    
    def discover_pdf_links(self, website_key: str, max_pages: int = 10) -> List[str]:
        """Discover PDF links from a website."""
        config = WEBSITES[website_key]
        base_url = config["base_url"]
        start_url = config.get("question_papers_url", base_url)
        
        logger.info(f"Discovering PDF links from {config['name']}")
        
        pdf_links = []
        pages_to_visit = [start_url]
        visited_pages = set()
        
        for page_num in range(max_pages):
            if not pages_to_visit:
                break
            
            current_url = pages_to_visit.pop(0)
            if current_url in visited_pages:
                continue
            
            visited_pages.add(current_url)
            logger.info(f"Scanning page {page_num + 1}: {current_url}")
            
            # Get page content
            soup = self.get_page_content(current_url, use_selenium=True)
            if not soup:
                continue
            
            # Find PDF links using configured selectors
            links = soup.find_all('a', href=True)
            
            for link in links:
                href = link.get('href')
                if not href:
                    continue
                
                # Make absolute URL
                full_url = urljoin(current_url, href)
                
                # Check if it's a PDF
                if is_pdf_url(full_url):
                    if is_valid_exam_url(full_url, urlparse(base_url).netloc):
                        pdf_links.append(full_url)
                        logger.debug(f"Found PDF: {full_url}")
                
                # Add more pages to visit if they contain exam-related content
                elif is_valid_exam_url(full_url, urlparse(base_url).netloc):
                    if full_url not in visited_pages and len(pages_to_visit) < 50:
                        pages_to_visit.append(full_url)
            
            # Random delay between page requests
            if page_num < max_pages - 1:
                delay = get_random_delay()
                logger.debug(f"Waiting {delay:.1f}s...")
                time.sleep(delay)
        
        # Remove duplicates and sort
        pdf_links = list(set(pdf_links))
        logger.info(f"Discovered {len(pdf_links)} unique PDF links from {config['name']}")
        
        return pdf_links
    
    def scrape_website(self, website_key: str, max_pdfs: int = 50) -> List[Dict]:
        """Scrape a single website for question papers."""
        config = WEBSITES[website_key]
        logger.info(f"Starting scrape of {config['name']} (max {max_pdfs} PDFs)")
        
        # Discover PDF links
        pdf_links = self.discover_pdf_links(website_key)
        
        if not pdf_links:
            logger.warning(f"No PDF links found for {config['name']}")
            return []
        
        # Limit the number of PDFs to process
        pdf_links = pdf_links[:max_pdfs]
        
        # Process PDFs
        progress = ProgressTracker(len(pdf_links))
        all_questions = []
        
        for i, pdf_url in enumerate(pdf_links):
            try:
                logger.info(f"Processing PDF {i+1}/{len(pdf_links)}: {pdf_url}")
                
                # Extract metadata from URL
                metadata = extract_exam_metadata_from_url(pdf_url, config)
                
                # Process the PDF
                questions = self.pdf_extractor.process_pdf_url(pdf_url, metadata)
                
                if questions:
                    all_questions.extend(questions)
                    progress.update(success=True)
                    logger.info(f"Extracted {len(questions)} questions from PDF")
                else:
                    progress.update(success=False)
                    logger.warning(f"No questions extracted from PDF")
                
            except Exception as e:
                logger.error(f"Failed to process PDF {pdf_url}: {e}")
                progress.update(success=False)
                continue
            
            # Progress update
            if (i + 1) % 5 == 0:
                progress.print_progress()
            
            # Delay between requests
            if i < len(pdf_links) - 1:
                delay = get_random_delay()
                time.sleep(delay)
        
        # Final progress
        progress.print_progress()
        
        # Save results
        if all_questions:
            filename = os.path.join(CSV_DIR, f"{website_key}_questions_{len(all_questions)}.csv")
            save_to_csv(all_questions, filename)
        
        logger.info(f"Completed scraping {config['name']}: {len(all_questions)} questions extracted")
        return all_questions
    
    def scrape_all_websites(self, max_pdfs_per_site: int = 20) -> Dict[str, List[Dict]]:
        """Scrape all configured websites."""
        logger.info(f"Starting comprehensive scrape of all {len(WEBSITES)} websites")
        
        results = {}
        
        for website_key in WEBSITES.keys():
            try:
                logger.info(f"\\n{'='*50}")
                logger.info(f"SCRAPING: {WEBSITES[website_key]['name']}")
                logger.info(f"{'='*50}")
                
                questions = self.scrape_website(website_key, max_pdfs_per_site)
                results[website_key] = questions
                
                # Save intermediate results
                if questions:
                    filename = f"{website_key}_intermediate.csv"
                    save_to_csv(questions, os.path.join(CSV_DIR, filename))
                
            except Exception as e:
                logger.error(f"Failed to scrape {website_key}: {e}")
                results[website_key] = []
                continue
        
        # Combine all results
        all_questions = []
        for website_questions in results.values():
            all_questions.extend(website_questions)
        
        # Save combined results
        if all_questions:
            filename = os.path.join(CSV_DIR, f"all_questions_combined_{len(all_questions)}.csv")
            save_to_csv(all_questions, filename)
        
        # Print summary
        logger.info(f"\\n{'='*60}")
        logger.info("SCRAPING SUMMARY")
        logger.info(f"{'='*60}")
        
        total_questions = 0
        for website_key, questions in results.items():
            count = len(questions)
            total_questions += count
            logger.info(f"{WEBSITES[website_key]['name']}: {count} questions")
        
        logger.info(f"\\nTOTAL QUESTIONS EXTRACTED: {total_questions}")
        logger.info(f"CSV files saved to: {CSV_DIR}")
        
        return results

class AsyncWebScraper:
    """Asynchronous version of the web scraper for better performance."""
    
    def __init__(self, concurrent_requests: int = 5):
        self.concurrent_requests = concurrent_requests
        self.semaphore = asyncio.Semaphore(concurrent_requests)
        self.pdf_extractor = PDFExtractor()
    
    async def get_page_content_async(self, session: aiohttp.ClientSession, url: str) -> Optional[BeautifulSoup]:
        """Asynchronously get page content."""
        async with self.semaphore:
            try:
                headers = {'User-Agent': get_random_user_agent()}
                
                async with session.get(url, headers=headers, timeout=30) as response:
                    if response.status == 200:
                        content = await response.read()
                        soup = BeautifulSoup(content, 'html.parser')
                        logger.debug(f"Fetched {url} ({len(content)} bytes)")
                        return soup
                    else:
                        logger.warning(f"HTTP {response.status} for {url}")
                        return None
                        
            except Exception as e:
                logger.error(f"Failed to fetch {url}: {e}")
                return None
    
    async def discover_pdf_links_async(self, website_key: str, max_pages: int = 10) -> List[str]:
        """Asynchronously discover PDF links."""
        config = WEBSITES[website_key]
        start_url = config.get("question_papers_url", config["base_url"])
        
        async with aiohttp.ClientSession() as session:
            # Get initial page
            soup = await self.get_page_content_async(session, start_url)
            if not soup:
                return []
            
            # Find all links
            links = soup.find_all('a', href=True)
            pdf_links = []
            
            for link in links:
                href = link.get('href')
                if href:
                    full_url = urljoin(start_url, href)
                    if is_pdf_url(full_url) and is_valid_exam_url(full_url, urlparse(config["base_url"]).netloc):
                        pdf_links.append(full_url)
            
            return list(set(pdf_links))
    
    async def scrape_website_async(self, website_key: str, max_pdfs: int = 50) -> List[Dict]:
        """Asynchronously scrape a website."""
        logger.info(f"Starting async scrape of {WEBSITES[website_key]['name']}")
        
        # Discover PDF links
        pdf_links = await self.discover_pdf_links_async(website_key)
        pdf_links = pdf_links[:max_pdfs]
        
        if not pdf_links:
            return []
        
        # Process PDFs (this part is still synchronous as PDF processing is I/O intensive)
        all_questions = []
        config = WEBSITES[website_key]
        
        for pdf_url in pdf_links:
            try:
                metadata = extract_exam_metadata_from_url(pdf_url, config)
                questions = self.pdf_extractor.process_pdf_url(pdf_url, metadata)
                if questions:
                    all_questions.extend(questions)
                
                # Small delay
                await asyncio.sleep(1)
                
            except Exception as e:
                logger.error(f"Failed to process {pdf_url}: {e}")
                continue
        
        return all_questions

# Convenience functions
def scrape_single_website(website_key: str, max_pdfs: int = 20) -> List[Dict]:
    """Scrape a single website."""
    scraper = WebScraper()
    return scraper.scrape_website(website_key, max_pdfs)

def scrape_all_websites(max_pdfs_per_site: int = 20) -> Dict[str, List[Dict]]:
    """Scrape all websites."""
    scraper = WebScraper()
    return scraper.scrape_all_websites(max_pdfs_per_site)

async def scrape_all_websites_async(max_pdfs_per_site: int = 20) -> Dict[str, List[Dict]]:
    """Asynchronously scrape all websites."""
    scraper = AsyncWebScraper()
    
    # Create tasks for all websites
    tasks = []
    for website_key in WEBSITES.keys():
        task = scraper.scrape_website_async(website_key, max_pdfs_per_site)
        tasks.append((website_key, task))
    
    # Execute all tasks
    results = {}
    for website_key, task in tasks:
        try:
            questions = await task
            results[website_key] = questions
        except Exception as e:
            logger.error(f"Failed to scrape {website_key}: {e}")
            results[website_key] = []
    
    return results
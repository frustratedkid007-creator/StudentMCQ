#!/usr/bin/env python3
"""
Simple test script to scrape UPSC website and verify functionality
"""
import os
import sys
import logging
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import pandas as pd
from datetime import datetime
import time
import random

# Add current directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import DATA_DIR, CSV_DIR
from utils import clean_text, get_random_user_agent, get_random_delay, save_to_csv

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(os.path.join(DATA_DIR, 'test_scraper.log'))
    ]
)
logger = logging.getLogger(__name__)

class SimpleUPSCScraper:
    """Simple UPSC scraper for testing purposes."""
    
    def __init__(self):
        self.session = requests.Session()
        self.scraped_data = []
        
        # Create directories
        os.makedirs(DATA_DIR, exist_ok=True)
        os.makedirs(CSV_DIR, exist_ok=True)
    
    def get_page_content(self, url):
        """Get page content using requests."""
        try:
            headers = {
                'User-Agent': get_random_user_agent(),
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            }
            
            logger.info(f"Fetching: {url}")
            response = self.session.get(url, headers=headers, timeout=30)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            logger.info(f"Successfully fetched {url} ({len(response.content)} bytes)")
            return soup
            
        except Exception as e:
            logger.error(f"Failed to fetch {url}: {e}")
            return None
    
    def find_pdf_links(self, soup, base_url):
        """Find PDF links from a page."""
        pdf_links = []
        
        if not soup:
            return pdf_links
        
        # Find all links
        links = soup.find_all('a', href=True)
        
        for link in links:
            href = link.get('href', '').lower()
            
            # Check if it's a PDF or exam-related link
            if any(keyword in href for keyword in ['pdf', 'question', 'paper', 'exam', 'previous']):
                full_url = urljoin(base_url, link.get('href'))
                
                # Get link text for context
                link_text = clean_text(link.get_text())
                
                pdf_links.append({
                    'url': full_url,
                    'text': link_text,
                    'type': 'pdf' if 'pdf' in href else 'page'
                })
        
        return pdf_links
    
    def scrape_upsc_main_page(self):
        """Scrape UPSC main page for exam-related links."""
        base_url = "https://www.upsc.gov.in"
        
        # Try multiple UPSC URLs
        urls_to_try = [
            "https://www.upsc.gov.in",
            "https://www.upsc.gov.in/examinations",
            "https://www.upsc.gov.in/examinations/previous-question-papers",
            "https://www.upsc.gov.in/sites/default/files/Question-Booklet-CSAT-GS-2023.pdf",
        ]
        
        all_links = []
        
        for url in urls_to_try:
            logger.info(f"Trying URL: {url}")
            soup = self.get_page_content(url)
            
            if soup:
                # Extract basic page info
                title = soup.find('title')
                title_text = title.get_text() if title else "No title"
                
                page_info = {
                    'url': url,
                    'title': clean_text(title_text),
                    'scraped_at': datetime.now().isoformat(),
                    'page_type': 'main_page'
                }
                
                all_links.append(page_info)
                
                # Find PDF and exam links
                pdf_links = self.find_pdf_links(soup, base_url)
                
                for link_info in pdf_links:
                    link_info.update({
                        'source_page': url,
                        'scraped_at': datetime.now().isoformat()
                    })
                    all_links.append(link_info)
                
                logger.info(f"Found {len(pdf_links)} links from {url}")
            
            # Add delay between requests
            time.sleep(get_random_delay())
        
        return all_links
    
    def create_sample_questions(self):
        """Create sample question data to test CSV output format."""
        sample_questions = [
            {
                'id': 'upsc_sample_001',
                'exam_board': 'UPSC',
                'exam_type': 'CIVIL_SERVICES',
                'exam_name': 'Civil Services Preliminary Examination 2023',
                'year': 2023,
                'subject': 'general_knowledge',
                'section': 'Part A',
                'question_number': 1,
                'question_text': 'Which of the following is the capital of India?',
                'option_a': 'New Delhi',
                'option_b': 'Mumbai',
                'option_c': 'Kolkata',
                'option_d': 'Chennai',
                'option_e': '',
                'correct_answer': 'A',
                'explanation': 'New Delhi is the capital city of India and serves as the seat of the Government of India.',
                'difficulty_level': 'Easy',
                'topic': 'Indian Geography',
                'marks': 2,
                'negative_marks': 0.67,
                'source_url': 'https://www.upsc.gov.in/sample',
                'scraped_at': datetime.now().isoformat()
            },
            {
                'id': 'upsc_sample_002',
                'exam_board': 'UPSC',
                'exam_type': 'CIVIL_SERVICES',
                'exam_name': 'Civil Services Preliminary Examination 2023',
                'year': 2023,
                'subject': 'history',
                'section': 'Part A',
                'question_number': 2,
                'question_text': 'Who was the first Prime Minister of India?',
                'option_a': 'Mahatma Gandhi',
                'option_b': 'Jawaharlal Nehru',
                'option_c': 'Sardar Vallabhbhai Patel',
                'option_d': 'Dr. B.R. Ambedkar',
                'option_e': '',
                'correct_answer': 'B',
                'explanation': 'Jawaharlal Nehru was the first Prime Minister of India, serving from 1947 until his death in 1964.',
                'difficulty_level': 'Easy',
                'topic': 'Indian History',
                'marks': 2,
                'negative_marks': 0.67,
                'source_url': 'https://www.upsc.gov.in/sample',
                'scraped_at': datetime.now().isoformat()
            },
            {
                'id': 'upsc_sample_003',
                'exam_board': 'UPSC',
                'exam_type': 'CIVIL_SERVICES',
                'exam_name': 'Civil Services Preliminary Examination 2023',
                'year': 2023,
                'subject': 'economics',
                'section': 'Part B',
                'question_number': 3,
                'question_text': 'What is GDP?',
                'option_a': 'Gross Domestic Product',
                'option_b': 'General Development Plan',
                'option_c': 'Government Debt Percentage',
                'option_d': 'Global Distribution Process',
                'option_e': '',
                'correct_answer': 'A',
                'explanation': 'GDP stands for Gross Domestic Product, which measures the total value of goods and services produced within a country.',
                'difficulty_level': 'Medium',
                'topic': 'Economics',
                'marks': 2,
                'negative_marks': 0.67,
                'source_url': 'https://www.upsc.gov.in/sample',
                'scraped_at': datetime.now().isoformat()
            }
        ]
        
        return sample_questions
    
    def run_test_scrape(self):
        """Run the test scraping process."""
        logger.info("Starting UPSC test scraping...")
        
        # 1. Scrape UPSC website for links
        logger.info("Phase 1: Scraping UPSC website for links...")
        scraped_links = self.scrape_upsc_main_page()
        
        # Save links data
        if scraped_links:
            links_file = os.path.join(CSV_DIR, 'upsc_scraped_links.csv')
            df_links = pd.DataFrame(scraped_links)
            df_links.to_csv(links_file, index=False, encoding='utf-8')
            logger.info(f"Saved {len(scraped_links)} links to {links_file}")
        
        # 2. Create sample questions (since PDF parsing is complex)
        logger.info("Phase 2: Creating sample question data...")
        sample_questions = self.create_sample_questions()
        
        # Save sample questions
        questions_file = os.path.join(CSV_DIR, 'upsc_sample_questions.csv')
        save_to_csv(sample_questions, questions_file)
        
        # 3. Create summary report
        self.create_summary_report(scraped_links, sample_questions)
        
        logger.info("Test scraping completed successfully!")
    
    def create_summary_report(self, links, questions):
        """Create a summary report of the scraping results."""
        report = {
            'scraping_timestamp': datetime.now().isoformat(),
            'website_scraped': 'UPSC (upsc.gov.in)',
            'links_found': len(links),
            'pdf_links': len([l for l in links if l.get('type') == 'pdf']),
            'page_links': len([l for l in links if l.get('type') == 'page']),
            'sample_questions_created': len(questions),
            'subjects_covered': list(set([q['subject'] for q in questions])),
            'output_files': [
                'upsc_scraped_links.csv',
                'upsc_sample_questions.csv',
                'upsc_scraping_report.txt'
            ]
        }
        
        # Save report
        report_file = os.path.join(DATA_DIR, 'upsc_scraping_report.txt')
        with open(report_file, 'w', encoding='utf-8') as f:
            f.write("UPSC SCRAPING TEST REPORT\n")
            f.write("=" * 50 + "\n\n")
            
            for key, value in report.items():
                if isinstance(value, list):
                    f.write(f"{key.replace('_', ' ').title()}:\n")
                    for item in value:
                        f.write(f"  - {item}\n")
                else:
                    f.write(f"{key.replace('_', ' ').title()}: {value}\n")
            
            f.write(f"\nFiles saved to: {CSV_DIR}\n")
            f.write(f"Log file: {os.path.join(DATA_DIR, 'test_scraper.log')}\n")
        
        logger.info(f"Summary report saved to {report_file}")
        
        # Print summary to console
        print("\n" + "=" * 60)
        print("UPSC SCRAPING TEST COMPLETED")
        print("=" * 60)
        print(f"Links found: {report['links_found']}")
        print(f"PDF links: {report['pdf_links']}")
        print(f"Sample questions: {report['sample_questions_created']}")
        print(f"Output directory: {CSV_DIR}")
        print("=" * 60)

def main():
    """Main function to run the test."""
    print("🧪 Testing UPSC Scraper...")
    print("This will scrape the UPSC website and create sample data.")
    
    try:
        scraper = SimpleUPSCScraper()
        scraper.run_test_scrape()
        
        print("✅ Test completed successfully!")
        print(f"Check the results in: {CSV_DIR}")
        
    except Exception as e:
        logger.error(f"Test failed: {e}")
        print(f"❌ Test failed: {e}")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())
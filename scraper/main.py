#!/usr/bin/env python3
"""
Main script for scraping competitive exam question papers
"""
import os
import sys
import argparse
import asyncio
import logging
from datetime import datetime

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import WEBSITES, CSV_DIR, LOGGING_CONFIG
from web_scraper import WebScraper, scrape_single_website, scrape_all_websites, scrape_all_websites_async
from utils import ProgressTracker

# Setup logging
logging.basicConfig(
    level=getattr(logging, LOGGING_CONFIG["level"]),
    format=LOGGING_CONFIG["format"],
    handlers=[
        logging.FileHandler(LOGGING_CONFIG["file"]),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

def print_banner():
    """Print application banner."""
    banner = """
╔══════════════════════════════════════════════════════════════╗
║              COMPETITIVE EXAM QUESTION SCRAPER               ║
║                                                              ║
║  Scrapes previous year question papers from:                ║
║  • UPSC (Union Public Service Commission)                   ║
║  • SSC (Staff Selection Commission)                         ║
║  • IBPS (Institute of Banking Personnel Selection)          ║
║  • SBI Careers                                              ║
║  • RBI Opportunities                                        ║
║                                                              ║
║  Output: CSV files with structured question data            ║
╚══════════════════════════════════════════════════════════════╝
    """
    print(banner)

def list_available_websites():
    """List all available websites for scraping."""
    print("\\nAvailable websites:")
    print("=" * 50)
    
    for key, config in WEBSITES.items():
        print(f"• {key:8} - {config['name']}")
        print(f"  URL: {config['base_url']}")
        print(f"  Exam Types: {', '.join(config['exam_types'])}")
        print()

def validate_website_key(website_key: str) -> bool:
    """Validate if website key exists."""
    return website_key in WEBSITES

def scrape_interactive():
    """Interactive scraping mode."""
    print("\\n" + "="*60)
    print("INTERACTIVE MODE")
    print("="*60)
    
    # List available websites
    list_available_websites()
    
    while True:
        choice = input("\\nEnter website key (or 'all' for all websites, 'q' to quit): ").strip().lower()
        
        if choice == 'q':
            print("Goodbye!")
            return
        
        if choice == 'all':
            max_pdfs = input("Max PDFs per website (default: 20): ").strip()
            max_pdfs = int(max_pdfs) if max_pdfs.isdigit() else 20
            
            use_async = input("Use async scraping? (y/n, default: n): ").strip().lower()
            
            print(f"\\nStarting scrape of ALL websites (max {max_pdfs} PDFs each)...")
            start_time = datetime.now()
            
            try:
                if use_async == 'y':
                    results = asyncio.run(scrape_all_websites_async(max_pdfs))
                else:
                    results = scrape_all_websites(max_pdfs)
                
                # Print results
                print_scraping_results(results, start_time)
                
            except KeyboardInterrupt:
                print("\\nScraping interrupted by user")
            except Exception as e:
                logger.error(f"Scraping failed: {e}")
            
            break
        
        elif validate_website_key(choice):
            max_pdfs = input("Max PDFs to process (default: 20): ").strip()
            max_pdfs = int(max_pdfs) if max_pdfs.isdigit() else 20
            
            print(f"\\nStarting scrape of {WEBSITES[choice]['name']} (max {max_pdfs} PDFs)...")
            start_time = datetime.now()
            
            try:
                questions = scrape_single_website(choice, max_pdfs)
                results = {choice: questions}
                print_scraping_results(results, start_time)
                
            except KeyboardInterrupt:
                print("\\nScraping interrupted by user")
            except Exception as e:
                logger.error(f"Scraping failed: {e}")
            
            break
        
        else:
            print(f"Invalid choice: {choice}. Please try again.")

def print_scraping_results(results: dict, start_time: datetime):
    """Print scraping results summary."""
    end_time = datetime.now()
    duration = end_time - start_time
    
    print("\\n" + "="*60)
    print("SCRAPING COMPLETED")
    print("="*60)
    
    total_questions = 0
    for website_key, questions in results.items():
        count = len(questions)
        total_questions += count
        website_name = WEBSITES[website_key]['name']
        print(f"• {website_name:30} {count:6} questions")
    
    print("-" * 60)
    print(f"{'TOTAL':30} {total_questions:6} questions")
    print(f"\\nTime taken: {duration}")
    print(f"CSV files saved to: {os.path.abspath(CSV_DIR)}")
    
    if total_questions > 0:
        print(f"\\n✅ Success! {total_questions} questions extracted and saved to CSV files.")
    else:
        print("\\n⚠️ No questions were extracted. Check the logs for more details.")

def main():
    """Main function."""
    parser = argparse.ArgumentParser(
        description="Scrape competitive exam question papers",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python main.py --interactive                    # Interactive mode
  python main.py --website upsc --max-pdfs 10    # Scrape UPSC with 10 PDFs
  python main.py --all --max-pdfs 5               # Scrape all sites, 5 PDFs each
  python main.py --list                           # List available websites
  python main.py --all --async                    # Use async scraping
        """
    )
    
    parser.add_argument(
        "--interactive", "-i",
        action="store_true",
        help="Run in interactive mode"
    )
    
    parser.add_argument(
        "--website", "-w",
        type=str,
        help="Website to scrape (upsc, ssc, ibps, sbi, rbi)"
    )
    
    parser.add_argument(
        "--all", "-a",
        action="store_true",
        help="Scrape all websites"
    )
    
    parser.add_argument(
        "--max-pdfs", "-m",
        type=int,
        default=20,
        help="Maximum number of PDFs to process per website (default: 20)"
    )
    
    parser.add_argument(
        "--list", "-l",
        action="store_true",
        help="List available websites"
    )
    
    parser.add_argument(
        "--async",
        action="store_true",
        help="Use asynchronous scraping (faster but more resource intensive)"
    )
    
    parser.add_argument(
        "--verbose", "-v",
        action="store_true",
        help="Enable verbose logging"
    )
    
    args = parser.parse_args()
    
    # Set logging level
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)
    
    # Print banner
    print_banner()
    
    # Handle arguments
    if args.list:
        list_available_websites()
        return
    
    if args.interactive:
        scrape_interactive()
        return
    
    # Validate arguments
    if args.website and not validate_website_key(args.website):
        print(f"Error: Invalid website key '{args.website}'")
        list_available_websites()
        return
    
    if not args.website and not args.all:
        print("Error: Must specify --website, --all, --interactive, or --list")
        parser.print_help()
        return
    
    # Start scraping
    start_time = datetime.now()
    
    try:
        if args.all:
            print(f"Starting scrape of ALL websites (max {args.max_pdfs} PDFs each)...")
            if args.async:
                results = asyncio.run(scrape_all_websites_async(args.max_pdfs))
            else:
                results = scrape_all_websites(args.max_pdfs)
        
        elif args.website:
            website_name = WEBSITES[args.website]['name']
            print(f"Starting scrape of {website_name} (max {args.max_pdfs} PDFs)...")
            questions = scrape_single_website(args.website, args.max_pdfs)
            results = {args.website: questions}
        
        print_scraping_results(results, start_time)
        
    except KeyboardInterrupt:
        print("\\nScraping interrupted by user")
        sys.exit(1)
    except Exception as e:
        logger.error(f"Scraping failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
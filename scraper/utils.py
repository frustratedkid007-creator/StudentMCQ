"""
Utility functions for the exam question scraper
"""
import re
import time
import random
import logging
import hashlib
from typing import List, Dict, Optional, Tuple
from urllib.parse import urljoin, urlparse
import pandas as pd
from datetime import datetime

from config import USER_AGENTS, SCRAPER_CONFIG, QUESTION_PATTERNS

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/scraper.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def get_random_user_agent() -> str:
    """Get a random user agent string."""
    return random.choice(USER_AGENTS)

def get_random_delay() -> float:
    """Get a random delay between requests."""
    base_delay = SCRAPER_CONFIG["delay_between_requests"]
    return base_delay + random.uniform(0.5, 2.0)

def clean_text(text: str) -> str:
    """Clean and normalize text content."""
    if not text:
        return ""
    
    # Remove extra whitespace and normalize
    text = re.sub(r'\s+', ' ', text.strip())
    
    # Remove common artifacts
    text = re.sub(r'[^\w\s\.\,\?\!\:\;\(\)\-\+\=\<\>\[\]\/\\\"\'%]', '', text)
    
    return text

def extract_year_from_text(text: str) -> Optional[int]:
    """Extract year from text content."""
    year_patterns = [
        r'\b(20\d{2})\b',  # 2000-2099
        r'\b(19\d{2})\b',  # 1900-1999
    ]
    
    for pattern in year_patterns:
        match = re.search(pattern, text)
        if match:
            year = int(match.group(1))
            if 1990 <= year <= 2030:  # Reasonable range for exam years
                return year
    return None

def generate_question_id(exam_board: str, exam_type: str, year: int, question_num: int) -> str:
    """Generate a unique ID for a question."""
    content = f"{exam_board}_{exam_type}_{year}_{question_num}"
    return hashlib.md5(content.encode()).hexdigest()[:12]

def parse_question_text(text: str) -> Dict[str, str]:
    """Parse question text to extract components."""
    lines = text.split('\n')
    result = {
        'question': '',
        'options': {},
        'answer': '',
        'explanation': ''
    }
    
    current_section = 'question'
    question_lines = []
    option_key = None
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        # Check for question number
        if re.match(QUESTION_PATTERNS['question_start'], line):
            current_section = 'question'
            question_lines.append(re.sub(QUESTION_PATTERNS['question_start'], '', line))
            continue
        
        # Check for options
        option_match = re.match(r'^\s*([A-E])[\.\)]\s*(.+)$', line)
        if option_match:
            current_section = 'options'
            option_key = option_match.group(1).upper()
            result['options'][option_key] = clean_text(option_match.group(2))
            continue
        
        # Check for answer
        answer_match = re.search(QUESTION_PATTERNS['answer_key'], line)
        if answer_match:
            current_section = 'answer'
            result['answer'] = answer_match.group(2).upper()
            continue
        
        # Check for explanation
        if re.search(r'(Explanation|Exp|Sol)[:\s]*', line):
            current_section = 'explanation'
            exp_text = re.sub(r'(Explanation|Exp|Sol)[:\s]*', '', line)
            result['explanation'] = clean_text(exp_text)
            continue
        
        # Continue current section
        if current_section == 'question':
            question_lines.append(line)
        elif current_section == 'options' and option_key:
            result['options'][option_key] += ' ' + line
        elif current_section == 'explanation':
            result['explanation'] += ' ' + line
    
    result['question'] = clean_text(' '.join(question_lines))
    
    # Clean up options
    for key in result['options']:
        result['options'][key] = clean_text(result['options'][key])
    
    result['explanation'] = clean_text(result['explanation'])
    
    return result

def validate_question_data(question_data: Dict) -> bool:
    """Validate if question data is complete and valid."""
    required_fields = ['question', 'options']
    
    for field in required_fields:
        if not question_data.get(field):
            return False
    
    # Check if we have at least 3 options
    if len(question_data.get('options', {})) < 3:
        return False
    
    # Check if question text is meaningful
    question = question_data.get('question', '')
    if len(question.split()) < 5:  # At least 5 words
        return False
    
    return True

def create_csv_row(question_data: Dict, metadata: Dict) -> Dict:
    """Create a CSV row from question data and metadata."""
    options = question_data.get('options', {})
    
    row = {
        'id': generate_question_id(
            metadata.get('exam_board', ''),
            metadata.get('exam_type', ''),
            metadata.get('year', 0),
            metadata.get('question_number', 0)
        ),
        'exam_board': metadata.get('exam_board', ''),
        'exam_type': metadata.get('exam_type', ''),
        'exam_name': metadata.get('exam_name', ''),
        'year': metadata.get('year', ''),
        'subject': metadata.get('subject', ''),
        'section': metadata.get('section', ''),
        'question_number': metadata.get('question_number', ''),
        'question_text': question_data.get('question', ''),
        'option_a': options.get('A', ''),
        'option_b': options.get('B', ''),
        'option_c': options.get('C', ''),
        'option_d': options.get('D', ''),
        'option_e': options.get('E', ''),
        'correct_answer': question_data.get('answer', ''),
        'explanation': question_data.get('explanation', ''),
        'difficulty_level': metadata.get('difficulty_level', 'Medium'),
        'topic': metadata.get('topic', ''),
        'marks': metadata.get('marks', 1),
        'negative_marks': metadata.get('negative_marks', 0.25),
        'source_url': metadata.get('source_url', ''),
        'scraped_at': datetime.now().isoformat()
    }
    
    return row

def save_to_csv(data: List[Dict], filename: str) -> None:
    """Save data to CSV file."""
    if not data:
        logger.warning(f"No data to save for {filename}")
        return
    
    df = pd.DataFrame(data)
    df.to_csv(filename, index=False, encoding='utf-8')
    logger.info(f"Saved {len(data)} records to {filename}")

def is_pdf_url(url: str) -> bool:
    """Check if URL points to a PDF file."""
    return url.lower().endswith('.pdf') or 'pdf' in url.lower()

def is_valid_exam_url(url: str, base_domain: str) -> bool:
    """Check if URL is valid for exam content."""
    if not url:
        return False
    
    parsed = urlparse(url)
    
    # Check domain
    if parsed.netloc and base_domain not in parsed.netloc:
        return False
    
    # Check for exam-related keywords
    exam_keywords = [
        'question', 'paper', 'exam', 'test', 'previous',
        'sample', 'mock', 'practice', 'pdf'
    ]
    
    url_lower = url.lower()
    return any(keyword in url_lower for keyword in exam_keywords)

def extract_exam_metadata_from_url(url: str, website_config: Dict) -> Dict:
    """Extract exam metadata from URL and path."""
    metadata = {
        'exam_board': website_config.get('name', ''),
        'source_url': url
    }
    
    url_lower = url.lower()
    
    # Extract exam type
    for exam_type in website_config.get('exam_types', []):
        if exam_type.lower() in url_lower:
            metadata['exam_type'] = exam_type.upper()
            break
    
    # Extract year
    year = extract_year_from_text(url)
    if year:
        metadata['year'] = year
    
    # Extract subject hints from URL
    subjects = {
        'english': ['english', 'lang'],
        'mathematics': ['math', 'quant', 'numerical'],
        'reasoning': ['reasoning', 'logical'],
        'general_knowledge': ['gk', 'general', 'awareness'],
        'science': ['science', 'physics', 'chemistry', 'biology'],
        'computer': ['computer', 'it', 'programming']
    }
    
    for subject, keywords in subjects.items():
        if any(keyword in url_lower for keyword in keywords):
            metadata['subject'] = subject
            break
    
    return metadata

def retry_on_failure(max_retries: int = 3, delay: float = 1.0):
    """Decorator for retrying failed operations."""
    def decorator(func):
        def wrapper(*args, **kwargs):
            last_exception = None
            
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if attempt < max_retries - 1:
                        time.sleep(delay * (attempt + 1))
                        logger.warning(f"Attempt {attempt + 1} failed: {e}. Retrying...")
                    else:
                        logger.error(f"All {max_retries} attempts failed: {e}")
            
            raise last_exception
        return wrapper
    return decorator

class ProgressTracker:
    """Track scraping progress."""
    
    def __init__(self, total_items: int):
        self.total_items = total_items
        self.processed_items = 0
        self.successful_items = 0
        self.failed_items = 0
        self.start_time = time.time()
    
    def update(self, success: bool = True):
        """Update progress counters."""
        self.processed_items += 1
        if success:
            self.successful_items += 1
        else:
            self.failed_items += 1
    
    def get_stats(self) -> Dict:
        """Get current statistics."""
        elapsed_time = time.time() - self.start_time
        progress_pct = (self.processed_items / self.total_items) * 100 if self.total_items > 0 else 0
        
        return {
            'total': self.total_items,
            'processed': self.processed_items,
            'successful': self.successful_items,
            'failed': self.failed_items,
            'progress_percent': round(progress_pct, 2),
            'elapsed_time': round(elapsed_time, 2),
            'items_per_second': round(self.processed_items / elapsed_time, 2) if elapsed_time > 0 else 0
        }
    
    def print_progress(self):
        """Print current progress."""
        stats = self.get_stats()
        print(f"Progress: {stats['processed']}/{stats['total']} ({stats['progress_percent']:.1f}%) "
              f"- Success: {stats['successful']}, Failed: {stats['failed']} "
              f"- Speed: {stats['items_per_second']:.1f} items/sec")
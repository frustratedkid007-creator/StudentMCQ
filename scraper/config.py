"""
Configuration settings for the exam scraper
"""
import os
from typing import Dict, List

# Base directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(BASE_DIR)  # Go up one level to main project
DATA_DIR = os.path.join(PROJECT_DIR, "scrapped_data")
CSV_DIR = os.path.join(DATA_DIR, "csv")
LOGS_DIR = os.path.join(BASE_DIR, "logs")

# Create directories if they don't exist
for directory in [DATA_DIR, CSV_DIR, LOGS_DIR]:
    os.makedirs(directory, exist_ok=True)

# Scraping configuration
SCRAPER_CONFIG = {
    "delay_between_requests": 2,  # seconds
    "max_retries": 3,
    "timeout": 30,
    "batch_size": 50,
    "enable_selenium": True,
    "headless": True,
}

# User agents for rotation
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
]

# Website configurations
WEBSITES = {
    "upsc": {
        "name": "UPSC",
        "base_url": "https://www.upsc.gov.in",
        "question_papers_url": "https://www.upsc.gov.in/examinations/previous-question-papers",
        "exam_types": ["civil_services", "engineering_services", "forest_service", "medical_services"],
        "selectors": {
            "paper_links": "a[href*='pdf'], a[href*='question'], a[href*='paper']",
            "exam_categories": ".exam-category, .paper-category",
            "year_filter": ".year-filter, .exam-year"
        }
    },
    "ssc": {
        "name": "SSC",
        "base_url": "https://ssc.nic.in",
        "question_papers_url": "https://ssc.nic.in/en/previous-question-papers",
        "exam_types": ["cgl", "chsl", "cpo", "stenographer", "je", "gd"],
        "selectors": {
            "paper_links": "a[href*='pdf'], .download-link",
            "exam_categories": ".exam-list li, .paper-category",
            "year_filter": ".year-select, .exam-year"
        }
    },
    "ibps": {
        "name": "IBPS",
        "base_url": "https://www.ibps.in",
        "question_papers_url": "https://www.ibps.in/previous-papers",
        "exam_types": ["po", "clerk", "so", "rrb_po", "rrb_clerk"],
        "selectors": {
            "paper_links": "a[href*='pdf'], .question-paper-link",
            "exam_categories": ".exam-category, .paper-type",
            "year_filter": ".year-filter"
        }
    },
    "sbi": {
        "name": "SBI",
        "base_url": "https://www.sbi.co.in",
        "question_papers_url": "https://www.sbi.co.in/web/careers/previous-papers",
        "exam_types": ["po", "clerk", "so", "apprentice"],
        "selectors": {
            "paper_links": "a[href*='pdf'], .career-link",
            "exam_categories": ".career-category",
            "year_filter": ".year-select"
        }
    },
    "rbi": {
        "name": "RBI",
        "base_url": "https://opportunities.rbi.org.in",
        "question_papers_url": "https://opportunities.rbi.org.in/previous-papers",
        "exam_types": ["grade_b", "assistant", "security_guard"],
        "selectors": {
            "paper_links": "a[href*='pdf'], .opportunity-link",
            "exam_categories": ".opportunity-category",
            "year_filter": ".year-filter"
        }
    }
}

# CSV Schema
CSV_COLUMNS = [
    "id",
    "exam_board",
    "exam_type",
    "exam_name",
    "year",
    "subject",
    "section",
    "question_number",
    "question_text",
    "option_a",
    "option_b", 
    "option_c",
    "option_d",
    "option_e",  # Some exams have 5 options
    "correct_answer",
    "explanation",
    "difficulty_level",
    "topic",
    "marks",
    "negative_marks",
    "source_url",
    "scraped_at"
]

# Question patterns (regex)
QUESTION_PATTERNS = {
    "question_start": r"^(\d+)[\.\)]\s*",
    "options": r"^\s*[A-E][\.\)]\s*(.+)$",
    "answer_key": r"(Answer|Ans)[:\s]*([A-E])",
    "explanation": r"(Explanation|Exp|Sol)[:\s]*(.+?)(?=\d+[\.\)]|\Z)",
}

# Logging configuration
LOGGING_CONFIG = {
    "level": "INFO",
    "format": "%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    "file": os.path.join(LOGS_DIR, "scraper.log")
}
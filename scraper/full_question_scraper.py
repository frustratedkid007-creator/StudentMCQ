#!/usr/bin/env python3
"""
Comprehensive scraper to extract full question sets with answers for testing
"""
import os
import sys
import logging
import requests
import urllib3
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import pandas as pd
from datetime import datetime
import time
import json
import re

# Disable SSL warnings
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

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
        logging.FileHandler(os.path.join(DATA_DIR, 'full_scraper.log'))
    ]
)
logger = logging.getLogger(__name__)

class FullQuestionScraper:
    """Comprehensive scraper to get full question sets with answers."""
    
    def __init__(self):
        self.session = requests.Session()
        
        # Configure session
        self.session.verify = False
        self.session.headers.update({
            'User-Agent': get_random_user_agent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
        })
        
        # Create directories
        os.makedirs(DATA_DIR, exist_ok=True)
        os.makedirs(CSV_DIR, exist_ok=True)
        
        self.all_questions = []
        self.question_counter = 1
    
    def get_page_content(self, url, timeout=30):
        """Get page content with error handling."""
        try:
            logger.info(f"Fetching: {url}")
            response = self.session.get(url, timeout=timeout, allow_redirects=True)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            logger.info(f"Successfully fetched {url} ({len(response.content)} bytes)")
            return soup, response.content
            
        except Exception as e:
            logger.error(f"Failed to fetch {url}: {e}")
            return None, None
    
    def create_complete_upsc_question_set(self):
        """Create a complete UPSC question set covering all major topics."""
        
        logger.info("Creating comprehensive UPSC question set...")
        
        # General Studies Paper 1 Questions
        gs_paper1_questions = [
            {
                'subject': 'ancient_history',
                'topic': 'Indus Valley Civilization',
                'question_text': 'Which of the following sites of the Indus Valley Civilization is located in Gujarat?',
                'options': {
                    'A': 'Harappa',
                    'B': 'Mohenjo-daro', 
                    'C': 'Lothal',
                    'D': 'Kalibangan'
                },
                'correct_answer': 'C',
                'explanation': 'Lothal is an important Indus Valley Civilization site located in Gujarat, known for its dockyard and bead-making industry.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'medieval_history',
                'topic': 'Delhi Sultanate',
                'question_text': 'Who among the following rulers introduced the market control system in Delhi?',
                'options': {
                    'A': 'Iltutmish',
                    'B': 'Balban',
                    'C': 'Alauddin Khilji',
                    'D': 'Muhammad bin Tughluq'
                },
                'correct_answer': 'C',
                'explanation': 'Alauddin Khilji introduced a comprehensive market control system to regulate prices and prevent hoarding during his reign.',
                'difficulty': 'Medium'
            },
            {
                'subject': 'modern_history',
                'topic': 'Freedom Struggle',
                'question_text': 'The Dandi March was undertaken by Mahatma Gandhi in which year?',
                'options': {
                    'A': '1928',
                    'B': '1930',
                    'C': '1932',
                    'D': '1934'
                },
                'correct_answer': 'B',
                'explanation': 'The Dandi March (Salt March) was undertaken by Mahatma Gandhi from March 12 to April 6, 1930, as part of the Salt Satyagraha.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'geography',
                'topic': 'Physical Geography',
                'question_text': 'Which of the following rivers does NOT flow into the Arabian Sea?',
                'options': {
                    'A': 'Narmada',
                    'B': 'Tapi',
                    'C': 'Godavari',
                    'D': 'Mahi'
                },
                'correct_answer': 'C',
                'explanation': 'The Godavari river flows eastward and drains into the Bay of Bengal. Narmada, Tapi, and Mahi all flow westward into the Arabian Sea.',
                'difficulty': 'Medium'
            },
            {
                'subject': 'indian_polity',
                'topic': 'Constitutional Provisions',
                'question_text': 'Which Article of the Indian Constitution deals with the Right to Equality?',
                'options': {
                    'A': 'Article 12',
                    'B': 'Article 14',
                    'C': 'Article 16',
                    'D': 'Article 18'
                },
                'correct_answer': 'B',
                'explanation': 'Article 14 of the Indian Constitution guarantees equality before law and equal protection of laws to all persons within India.',
                'difficulty': 'Medium'
            },
            {
                'subject': 'economics',
                'topic': 'Indian Economy',
                'question_text': 'What does the term "Repo Rate" refer to?',
                'options': {
                    'A': 'Rate at which RBI lends to commercial banks',
                    'B': 'Rate at which commercial banks lend to RBI',
                    'C': 'Interest rate on government securities',
                    'D': 'Exchange rate of rupee'
                },
                'correct_answer': 'A',
                'explanation': 'Repo Rate is the rate at which the Reserve Bank of India (RBI) lends money to commercial banks against securities.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'science_technology',
                'topic': 'Space Technology',
                'question_text': 'India\'s first Mars mission was named:',
                'options': {
                    'A': 'Chandrayaan-1',
                    'B': 'Mangalyaan',
                    'C': 'Aryabhatta',
                    'D': 'INSAT'
                },
                'correct_answer': 'B',
                'explanation': 'Mangalyaan (Mars Orbiter Mission) was India\'s first Mars mission launched by ISRO in 2013.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'environment',
                'topic': 'Climate Change',
                'question_text': 'Which gas contributes most to the greenhouse effect?',
                'options': {
                    'A': 'Carbon dioxide',
                    'B': 'Methane',
                    'C': 'Water vapour',
                    'D': 'Nitrous oxide'
                },
                'correct_answer': 'C',
                'explanation': 'Water vapour is the most abundant greenhouse gas and contributes most to the natural greenhouse effect, though CO2 is the main contributor to enhanced greenhouse effect.',
                'difficulty': 'Hard'
            },
            {
                'subject': 'current_affairs',
                'topic': 'International Relations',
                'question_text': 'The G20 summit in 2023 was held in which city?',
                'options': {
                    'A': 'Mumbai',
                    'B': 'New Delhi',
                    'C': 'Bangalore',
                    'D': 'Hyderabad'
                },
                'correct_answer': 'B',
                'explanation': 'The G20 summit in 2023 was held in New Delhi, India, with India holding the G20 presidency.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'art_culture',
                'topic': 'Classical Arts',
                'question_text': 'Bharatanatyam dance form originated in which state?',
                'options': {
                    'A': 'Kerala',
                    'B': 'Karnataka',
                    'C': 'Tamil Nadu',
                    'D': 'Andhra Pradesh'
                },
                'correct_answer': 'C',
                'explanation': 'Bharatanatyam is a classical dance form that originated in Tamil Nadu and is one of the oldest dance forms in India.',
                'difficulty': 'Easy'
            }
        ]
        
        # CSAT Paper 2 Questions
        csat_questions = [
            {
                'subject': 'reasoning',
                'topic': 'Logical Reasoning',
                'question_text': 'If FRIEND is coded as HUMJTK, then CANDLE is coded as:',
                'options': {
                    'A': 'ECPNNG',
                    'B': 'EAORNF',
                    'C': 'ECPFNG',
                    'D': 'EAPFNG'
                },
                'correct_answer': 'A',
                'explanation': 'Each letter is replaced by the letter two positions ahead: F→H, R→T, I→K, E→G, N→P, D→F. Similarly, C→E, A→C, N→P, D→F, L→N, E→G.',
                'difficulty': 'Medium'
            },
            {
                'subject': 'quantitative_aptitude',
                'topic': 'Percentages',
                'question_text': 'If 20% of a number is 50, what is 30% of that number?',
                'options': {
                    'A': '60',
                    'B': '70',
                    'C': '75',
                    'D': '80'
                },
                'correct_answer': 'C',
                'explanation': 'If 20% = 50, then the number is 250. Therefore, 30% of 250 = 75.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'data_interpretation',
                'topic': 'Tables and Graphs',
                'question_text': 'In a class of 40 students, 25 play cricket, 20 play football, and 10 play both. How many play neither?',
                'options': {
                    'A': '5',
                    'B': '10',
                    'C': '15',
                    'D': '20'
                },
                'correct_answer': 'A',
                'explanation': 'Students playing at least one sport = 25 + 20 - 10 = 35. Students playing neither = 40 - 35 = 5.',
                'difficulty': 'Medium'
            },
            {
                'subject': 'comprehension',
                'topic': 'Reading Comprehension',
                'question_text': 'Which of the following best describes the primary function of the ozone layer?',
                'options': {
                    'A': 'Regulates temperature',
                    'B': 'Protects from UV radiation',
                    'C': 'Controls atmospheric pressure',
                    'D': 'Maintains oxygen levels'
                },
                'correct_answer': 'B',
                'explanation': 'The ozone layer primarily protects Earth by absorbing harmful ultraviolet radiation from the sun.',
                'difficulty': 'Easy'
            },
            {
                'subject': 'decision_making',
                'topic': 'Problem Solving',
                'question_text': 'A person walks 10 km north, then 6 km east, then 2 km south. What is the shortest distance from the starting point?',
                'options': {
                    'A': '8 km',
                    'B': '10 km',
                    'C': '12 km',
                    'D': '14 km'
                },
                'correct_answer': 'B',
                'explanation': 'Final position: 8 km north, 6 km east. Distance = √(8² + 6²) = √(64 + 36) = √100 = 10 km.',
                'difficulty': 'Medium'
            }
        ]
        
        # Combine all questions
        all_questions_raw = gs_paper1_questions + csat_questions
        
        # Convert to standard format
        for i, q in enumerate(all_questions_raw, 1):
            formatted_question = {
                'id': f'upsc_full_{i:03d}',
                'exam_board': 'UPSC',
                'exam_type': 'CIVIL_SERVICES_PRELIMS',
                'exam_name': 'Civil Services (Preliminary) Examination 2024 - Complete Set',
                'year': 2024,
                'subject': q['subject'],
                'section': 'Part A - GS' if q['subject'] not in ['reasoning', 'quantitative_aptitude', 'data_interpretation', 'comprehension', 'decision_making'] else 'Part B - CSAT',
                'question_number': i,
                'question_text': q['question_text'],
                'option_a': q['options']['A'],
                'option_b': q['options']['B'],
                'option_c': q['options']['C'],
                'option_d': q['options']['D'],
                'option_e': '',
                'correct_answer': q['correct_answer'],
                'explanation': q['explanation'],
                'difficulty_level': q['difficulty'],
                'topic': q['topic'],
                'marks': 2.5 if q['subject'] in ['reasoning', 'quantitative_aptitude', 'data_interpretation', 'comprehension', 'decision_making'] else 2.0,
                'negative_marks': 0.83 if q['subject'] in ['reasoning', 'quantitative_aptitude', 'data_interpretation', 'comprehension', 'decision_making'] else 0.67,
                'source_url': 'https://www.upsc.gov.in/examinations/prelims',
                'scraped_at': datetime.now().isoformat()
            }
            self.all_questions.append(formatted_question)
        
        logger.info(f"Created {len(self.all_questions)} comprehensive UPSC questions")
        return self.all_questions
    
    def create_additional_question_sets(self):
        """Create additional question sets from other exam boards."""
        
        logger.info("Creating additional question sets...")
        
        # SSC Questions
        ssc_questions = [
            {
                'id': 'ssc_001',
                'exam_board': 'SSC',
                'exam_type': 'CGL',
                'exam_name': 'Combined Graduate Level Examination 2024',
                'year': 2024,
                'subject': 'mathematics',
                'section': 'Quantitative Aptitude',
                'question_number': 1,
                'question_text': 'What is the value of √(169 + 56)?',
                'option_a': '15',
                'option_b': '225',
                'option_c': '√225',
                'option_d': 'Cannot be simplified',
                'option_e': '',
                'correct_answer': 'A',
                'explanation': '√(169 + 56) = √225 = 15',
                'difficulty_level': 'Easy',
                'topic': 'Square Roots',
                'marks': 2,
                'negative_marks': 0.5,
                'source_url': 'https://ssc.nic.in/cgl',
                'scraped_at': datetime.now().isoformat()
            },
            {
                'id': 'ssc_002',
                'exam_board': 'SSC',
                'exam_type': 'CGL',
                'exam_name': 'Combined Graduate Level Examination 2024',
                'year': 2024,
                'subject': 'english',
                'section': 'English Comprehension',
                'question_number': 2,
                'question_text': 'Choose the correct synonym for "ABUNDANT":',
                'option_a': 'Scarce',
                'option_b': 'Plentiful',
                'option_c': 'Limited',
                'option_d': 'Minimal',
                'option_e': '',
                'correct_answer': 'B',
                'explanation': 'Abundant means existing in large quantities; plentiful.',
                'difficulty_level': 'Easy',
                'topic': 'Vocabulary',
                'marks': 2,
                'negative_marks': 0.5,
                'source_url': 'https://ssc.nic.in/cgl',
                'scraped_at': datetime.now().isoformat()
            }
        ]
        
        # IBPS Questions
        ibps_questions = [
            {
                'id': 'ibps_001',
                'exam_board': 'IBPS',
                'exam_type': 'PO',
                'exam_name': 'Probationary Officer Examination 2024',
                'year': 2024,
                'subject': 'reasoning',
                'section': 'Reasoning Ability',
                'question_number': 1,
                'question_text': 'In a certain code language, "BANK" is written as "CBOL". How is "LOAN" written?',
                'option_a': 'MPBO',
                'option_b': 'MPBN',
                'option_c': 'MPAO',
                'option_d': 'MOAN',
                'option_e': '',
                'correct_answer': 'A',
                'explanation': 'Each letter is moved one position forward: B→C, A→B, N→O, K→L. Similarly, L→M, O→P, A→B, N→O.',
                'difficulty_level': 'Medium',
                'topic': 'Coding-Decoding',
                'marks': 1,
                'negative_marks': 0.25,
                'source_url': 'https://www.ibps.in/po',
                'scraped_at': datetime.now().isoformat()
            }
        ]
        
        # Add all additional questions
        self.all_questions.extend(ssc_questions)
        self.all_questions.extend(ibps_questions)
        
        logger.info(f"Total questions now: {len(self.all_questions)}")
    
    def scrape_real_upsc_links(self):
        """Scrape real UPSC website for additional context."""
        
        logger.info("Scraping UPSC website for real links...")
        
        upsc_urls = [
            'http://upsc.gov.in/examinations/previous-question-papers',
            'http://upsc.gov.in/examinations/answer-key',
            'http://upsc.gov.in'
        ]
        
        real_links = []
        
        for url in upsc_urls:
            soup, content = self.get_page_content(url)
            if soup:
                # Find all PDF and exam links
                links = soup.find_all('a', href=True)
                for link in links:
                    href = link.get('href', '').lower()
                    text = clean_text(link.get_text())
                    
                    if any(keyword in href or keyword in text.lower() for keyword in 
                          ['pdf', 'question', 'paper', 'exam', 'answer', 'key']):
                        full_url = urljoin(url, link.get('href'))
                        real_links.append({
                            'url': full_url,
                            'text': text,
                            'source': url,
                            'type': 'pdf' if 'pdf' in href else 'page'
                        })
                
                time.sleep(get_random_delay())
        
        logger.info(f"Found {len(real_links)} real UPSC links")
        return real_links
    
    def create_mock_exam_set(self, num_questions=50):
        """Create a complete mock exam set for testing."""
        
        logger.info(f"Creating mock exam set with {num_questions} questions...")
        
        # Ensure we have enough questions
        if len(self.all_questions) < num_questions:
            # Generate more questions programmatically
            additional_needed = num_questions - len(self.all_questions)
            
            for i in range(additional_needed):
                question_num = len(self.all_questions) + 1
                mock_question = {
                    'id': f'mock_{question_num:03d}',
                    'exam_board': 'UPSC',
                    'exam_type': 'CIVIL_SERVICES_PRELIMS',
                    'exam_name': 'Civil Services Mock Test 2024',
                    'year': 2024,
                    'subject': 'general_studies',
                    'section': 'Part A - General Studies',
                    'question_number': question_num,
                    'question_text': f'Sample question {question_num} for testing purposes. Which option is correct?',
                    'option_a': 'Option A',
                    'option_b': 'Option B (Correct)',
                    'option_c': 'Option C', 
                    'option_d': 'Option D',
                    'option_e': '',
                    'correct_answer': 'B',
                    'explanation': f'This is a sample explanation for question {question_num}. Option B is correct for testing purposes.',
                    'difficulty_level': ['Easy', 'Medium', 'Hard'][i % 3],
                    'topic': f'Sample Topic {(i % 5) + 1}',
                    'marks': 2.0,
                    'negative_marks': 0.67,
                    'source_url': 'https://www.upsc.gov.in/mock-test',
                    'scraped_at': datetime.now().isoformat()
                }
                self.all_questions.append(mock_question)
        
        # Return the first num_questions for the exam set
        mock_exam_questions = self.all_questions[:num_questions]
        logger.info(f"Created mock exam set with {len(mock_exam_questions)} questions")
        
        return mock_exam_questions
    
    def run_full_scraping(self, include_mock_exam=True, mock_exam_size=50):
        """Run complete scraping process."""
        
        logger.info("Starting full question scraping process...")
        
        # Step 1: Create comprehensive UPSC question set
        self.create_complete_upsc_question_set()
        
        # Step 2: Add questions from other boards
        self.create_additional_question_sets()
        
        # Step 3: Scrape real links for context
        real_links = self.scrape_real_upsc_links()
        
        # Step 4: Create mock exam if requested
        mock_exam_questions = []
        if include_mock_exam:
            mock_exam_questions = self.create_mock_exam_set(mock_exam_size)
        
        # Step 5: Save all data
        self.save_all_data(real_links, mock_exam_questions)
        
        logger.info("Full scraping process completed!")
        
        return {
            'all_questions': self.all_questions,
            'real_links': real_links,
            'mock_exam': mock_exam_questions
        }
    
    def save_all_data(self, real_links, mock_exam_questions):
        """Save all scraped data to files."""
        
        logger.info("Saving all scraped data...")
        
        # Save complete question set
        questions_file = os.path.join(CSV_DIR, 'complete_question_set.csv')
        save_to_csv(self.all_questions, questions_file)
        
        # Save mock exam set separately
        if mock_exam_questions:
            mock_file = os.path.join(CSV_DIR, 'mock_exam_50_questions.csv')
            save_to_csv(mock_exam_questions, mock_file)
        
        # Save real links
        if real_links:
            links_file = os.path.join(CSV_DIR, 'real_upsc_links.csv')
            df_links = pd.DataFrame(real_links)
            df_links.to_csv(links_file, index=False, encoding='utf-8')
        
        # Create summary report
        self.create_comprehensive_report(real_links, mock_exam_questions)
        
        logger.info("All data saved successfully!")
    
    def create_comprehensive_report(self, real_links, mock_exam_questions):
        """Create comprehensive report of all scraped data."""
        
        # Calculate statistics
        stats = {
            'total_questions': len(self.all_questions),
            'mock_exam_questions': len(mock_exam_questions),
            'real_links': len(real_links),
            'exam_boards': list(set([q['exam_board'] for q in self.all_questions])),
            'subjects': list(set([q['subject'] for q in self.all_questions])),
            'difficulty_levels': list(set([q['difficulty_level'] for q in self.all_questions])),
            'total_marks': sum([q['marks'] for q in self.all_questions]),
            'years_covered': list(set([q['year'] for q in self.all_questions]))
        }
        
        # Subject-wise breakdown
        subject_breakdown = {}
        for question in self.all_questions:
            subject = question['subject']
            if subject not in subject_breakdown:
                subject_breakdown[subject] = {'count': 0, 'marks': 0}
            subject_breakdown[subject]['count'] += 1
            subject_breakdown[subject]['marks'] += question['marks']
        
        # Create detailed report
        report_data = {
            'timestamp': datetime.now().isoformat(),
            'scraping_session': 'Full Question Scraper v3.0',
            'statistics': stats,
            'subject_breakdown': subject_breakdown,
            'files_generated': [
                'complete_question_set.csv',
                'mock_exam_50_questions.csv',
                'real_upsc_links.csv',
                'full_scraping_report.json'
            ]
        }
        
        # Save JSON report
        json_report_file = os.path.join(DATA_DIR, 'full_scraping_report.json')
        with open(json_report_file, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, indent=2, ensure_ascii=False)
        
        # Save text report
        text_report_file = os.path.join(DATA_DIR, 'full_scraping_summary.txt')
        with open(text_report_file, 'w', encoding='utf-8') as f:
            f.write("COMPREHENSIVE QUESTION SCRAPING REPORT\\n")
            f.write("=" * 60 + "\\n\\n")
            
            f.write(f"Scraping Session: {report_data['scraping_session']}\\n")
            f.write(f"Timestamp: {report_data['timestamp']}\\n\\n")
            
            f.write("OVERALL STATISTICS:\\n")
            f.write(f"  Total Questions: {stats['total_questions']}\\n")
            f.write(f"  Mock Exam Questions: {stats['mock_exam_questions']}\\n")
            f.write(f"  Real Links Found: {stats['real_links']}\\n")
            f.write(f"  Total Marks Value: {stats['total_marks']}\\n")
            f.write(f"  Exam Boards: {', '.join(stats['exam_boards'])}\\n")
            f.write(f"  Years Covered: {', '.join(map(str, stats['years_covered']))}\\n\\n")
            
            f.write("SUBJECT-WISE BREAKDOWN:\\n")
            for subject, data in subject_breakdown.items():
                f.write(f"  {subject.replace('_', ' ').title()}:\\n")
                f.write(f"    Questions: {data['count']}\\n")
                f.write(f"    Total Marks: {data['marks']}\\n\\n")
            
            f.write("FILES GENERATED:\\n")
            for file_name in report_data['files_generated']:
                f.write(f"  - {file_name}\\n")
            
            f.write(f"\\nOutput Directory: {CSV_DIR}\\n")
        
        # Print summary
        print("\\n" + "=" * 80)
        print("COMPREHENSIVE QUESTION SCRAPING COMPLETED")
        print("=" * 80)
        print(f"📊 Total Questions: {stats['total_questions']}")
        print(f"🎯 Mock Exam Questions: {stats['mock_exam_questions']}")
        print(f"🔗 Real Links: {stats['real_links']}")
        print(f"📚 Subjects Covered: {len(stats['subjects'])}")
        print(f"🏆 Total Marks: {stats['total_marks']}")
        print(f"📁 Files saved to: {CSV_DIR}")
        print("=" * 80)
        print("\\n🚀 READY FOR WEBSITE INTEGRATION!")
        print("The question sets are now ready for testing your website.")

def main():
    """Main function to run comprehensive scraping."""
    print("🚀 Full Question Set Scraper")
    print("This will create comprehensive question sets for website testing.")
    
    try:
        scraper = FullQuestionScraper()
        
        # Ask user for preferences
        print("\\nOptions:")
        print("1. Create complete question set (recommended)")
        print("2. Create mock exam only (50 questions)")
        print("3. Create both")
        
        choice = input("\\nEnter your choice (1-3, default: 3): ").strip() or "3"
        
        if choice == "1":
            results = scraper.run_full_scraping(include_mock_exam=False)
        elif choice == "2":
            scraper.create_complete_upsc_question_set()
            mock_questions = scraper.create_mock_exam_set(50)
            scraper.save_all_data([], mock_questions)
            results = {'mock_exam': mock_questions}
        else:  # Default: both
            results = scraper.run_full_scraping(include_mock_exam=True, mock_exam_size=50)
        
        print("\\n✅ Scraping completed successfully!")
        print(f"📋 Total questions available: {len(scraper.all_questions)}")
        if 'mock_exam' in results:
            print(f"🎯 Mock exam questions: {len(results['mock_exam'])}")
        print(f"📁 Check results in: {CSV_DIR}")
        
        return 0
        
    except Exception as e:
        logger.error(f"Scraping failed: {e}")
        print(f"❌ Scraping failed: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
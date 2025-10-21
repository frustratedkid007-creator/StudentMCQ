#!/usr/bin/env python3
"""
Migration script to convert scraped flat data to proper website schema
"""
import requests
import csv
import json
import uuid
from datetime import datetime
import logging
import os
import argparse
from dotenv import load_dotenv

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SchemaConverter:
    def __init__(self, csv_file: str | None = None):
        # Load variables from .env if present
        load_dotenv()
        # Allow overriding via environment variables; no hardcoded secrets
        self.supabase_url = os.getenv('SUPABASE_URL')
        # Support common variable names
        self.supabase_key = os.getenv('SUPABASE_KEY') or os.getenv('SUPABASE_SERVICE_ROLE_KEY')
        if not self.supabase_url or not self.supabase_key:
            raise RuntimeError('SUPABASE_URL and SUPABASE_KEY (service role) must be set in environment or .env')
        
        self.headers = {
            'apikey': self.supabase_key,
            'Authorization': f'Bearer {self.supabase_key}',
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates,return=minimal'
        }
        
        # Default CSV path: scrapped_data/csv/complete_question_set.csv (relative to project root)
        default_csv = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'scrapped_data', 'csv', 'complete_question_set.csv'))
        self.csv_file = csv_file or default_csv
        
        # Maps for existing data
        self.existing_exams = {}
        self.existing_subjects = {}
        self.existing_topics = {}

    def load_scraped_data(self):
        """Load our scraped flat data"""
        try:
            rows = []
            with open(self.csv_file, 'r', encoding='utf-8-sig', newline='') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    rows.append(row)
            logger.info(f"Loaded {len(rows)} questions from scraped data: {os.path.basename(self.csv_file)}")
            return rows
        except Exception as e:
            logger.error(f"Error loading scraped data from {self.csv_file}: {e}")
            return None

    def get_existing_data(self):
        """Get existing exams, subjects, and topics from database"""
        try:
            # Get existing exams
            response = requests.get(f"{self.supabase_url}/rest/v1/exams", headers=self.headers)
            if response.status_code == 200:
                exams = response.json()
                for exam in exams:
                    self.existing_exams[exam['name'].lower()] = exam
                logger.info(f"Found {len(exams)} existing exams")
            
            # Get existing subjects  
            response = requests.get(f"{self.supabase_url}/rest/v1/subjects", headers=self.headers)
            if response.status_code == 200:
                subjects = response.json()
                for subject in subjects:
                    self.existing_subjects[subject['name'].lower()] = subject
                logger.info(f"Found {len(subjects)} existing subjects")
            
            # Get existing topics
            response = requests.get(f"{self.supabase_url}/rest/v1/topics", headers=self.headers)
            if response.status_code == 200:
                topics = response.json()
                for topic in topics:
                    self.existing_topics[topic['name'].lower()] = topic
                logger.info(f"Found {len(topics)} existing topics")
                
        except Exception as e:
            logger.error(f"Error getting existing data: {e}")

    def create_exam_if_needed(self, exam_board):
        """Create exam if it doesn't exist"""
        exam_key = str(exam_board or '').lower() or 'upsc'
        
        if exam_key in self.existing_exams:
            return self.existing_exams[exam_key]['id']
        
        # Map exam boards to categories
        category_map = {
            'upsc': 'upsc',
            'ssc': 'ssc', 
            'ibps': 'banking',
            'sbi': 'banking',
            'rbi': 'banking'
        }
        
        exam_data = {
            'id': str(uuid.uuid4()),
            'name': exam_key.upper(),
            'slug': exam_key,
            'category': category_map.get(exam_key, 'other'),
            'full_name': f"{exam_key.upper()} Competitive Examination",
            'description': f"Questions from {exam_key.upper()} examinations",
            'is_active': True,
            'featured': exam_key == 'upsc',
            'total_questions': 0,
            'display_order': len(self.existing_exams) + 1,
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        try:
            response = requests.post(f"{self.supabase_url}/rest/v1/exams?on_conflict=slug", 
                                   headers=self.headers, json=[exam_data])
            if response.status_code in [200, 201]:
                logger.info(f"Created exam: {exam_data['name']}")
                self.existing_exams[exam_key] = exam_data
                return exam_data['id']
            else:
                logger.error(f"Failed to create exam {exam_board}: {response.text}")
                return None
        except Exception as e:
            logger.error(f"Error creating exam {exam_board}: {e}")
            return None

    def create_subject_if_needed(self, subject_name, exam_id):
        """Create subject if it doesn't exist"""
        if not subject_name:
            return None
        subject_key = str(subject_name).lower().replace('_', ' ')
        
        # Check if subject exists for this exam
        for subject in self.existing_subjects.values():
            if subject['name'].lower() == subject_key and subject['exam_id'] == exam_id:
                return subject['id']
        
        # Create friendly names
        name_map = {
            'ancient_history': 'Ancient History',
            'medieval_history': 'Medieval History', 
            'modern_history': 'Modern History',
            'indian_polity': 'Indian Polity',
            'science_technology': 'Science & Technology',
            'art_culture': 'Art & Culture',
            'current_affairs': 'Current Affairs',
            'quantitative_aptitude': 'Quantitative Aptitude',
            'data_interpretation': 'Data Interpretation',
            'decision_making': 'Decision Making',
            'general_studies': 'General Studies'
        }
        
        friendly_name = name_map.get(subject_name, subject_key.replace('_', ' ').title())
        
        subject_data = {
            'id': str(uuid.uuid4()),
            'name': friendly_name,
            'slug': subject_key.replace(' ', '_'),
            'exam_id': exam_id,
            'description': f"Questions related to {friendly_name}",
            'is_active': True,
            'total_questions': 0,
            'display_order': len(self.existing_subjects) + 1,
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        try:
            response = requests.post(f"{self.supabase_url}/rest/v1/subjects?on_conflict=exam_id,slug",
                                   headers=self.headers, json=[subject_data])
            if response.status_code in [200, 201]:
                logger.info(f"Created subject: {friendly_name}")
                self.existing_subjects[subject_key] = subject_data
                return subject_data['id']
            else:
                logger.error(f"Failed to create subject {friendly_name}: {response.text}")
                return None
        except Exception as e:
            logger.error(f"Error creating subject {friendly_name}: {e}")
            return None

    def create_topic_if_needed(self, topic_name, subject_id):
        """Create topic if it doesn't exist"""
        if not topic_name or not subject_id:
            return None
        
        topic_key = str(topic_name).lower()
        
        # Check if topic exists for this subject
        for topic in self.existing_topics.values():
            if topic['name'].lower() == topic_key and topic['subject_id'] == subject_id:
                return topic['id']
        
        topic_data = {
            'id': str(uuid.uuid4()),
            'name': topic_name.title(),
            'slug': topic_key.replace(' ', '_'),
            'subject_id': subject_id,
            'description': f"Questions on {topic_name.title()}",
            'is_active': True,
            'total_questions': 0,
            'display_order': len(self.existing_topics) + 1,
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }
        
        try:
            response = requests.post(f"{self.supabase_url}/rest/v1/topics?on_conflict=subject_id,slug",
                                   headers=self.headers, json=[topic_data])
            if response.status_code in [200, 201]:
                logger.info(f"Created topic: {topic_name}")
                self.existing_topics[topic_key] = topic_data
                return topic_data['id']
            else:
                logger.error(f"Failed to create topic {topic_name}: {response.text}")
                return None
        except Exception as e:
            logger.error(f"Error creating topic {topic_name}: {e}")
            return None

    def convert_difficulty(self, difficulty):
        """Convert difficulty to enum format"""
        if not difficulty:
            return 'medium'
        
        difficulty_map = {
            'easy': 'easy',
            'medium': 'medium', 
            'hard': 'hard'
        }
        
        return difficulty_map.get(str(difficulty).lower(), 'medium')

    def migrate_questions(self, scraped_questions, limit: int | None = None):
        """Convert and migrate questions to proper schema"""
        migrated_count = 0
        failed_count = 0
        
        total = len(scraped_questions)
        if limit is not None:
            scraped_questions = scraped_questions[:limit]
            logger.info(f"Limiting migration to first {limit} of {total} questions for safety")
        
        for i, scraped_q in enumerate(scraped_questions):
            try:
                logger.info(f"Processing question {i+1}/{len(scraped_questions)}")
                
                # Get/create exam
                exam_id = self.create_exam_if_needed(scraped_q.get('exam_board', 'UPSC'))
                if not exam_id:
                    failed_count += 1
                    continue
                
                # Get/create subject
                subject_id = None
                if scraped_q.get('subject'):
                    subject_id = self.create_subject_if_needed(scraped_q['subject'], exam_id)
                
                # Get/create topic
                topic_id = None
                if scraped_q.get('topic'):
                    topic_id = self.create_topic_if_needed(scraped_q['topic'], subject_id)
                
                # Create question
                question_id = str(uuid.uuid4())
                question_data = {
                    'id': question_id,
                    'exam_id': exam_id,
                    'subject_id': subject_id,
                    'topic_id': topic_id,
                    'statement': scraped_q['question_text'],
                    'explanation': scraped_q.get('explanation'),
                    'marks': float(scraped_q.get('marks', 1)),
                    'negative_marks': float(scraped_q.get('negative_marks', 0)),
                    'difficulty': self.convert_difficulty(scraped_q.get('difficulty_level')),
                    'status': 'published',
                    'is_active': True,
                    'is_archived': False,
                    'featured': False,
                    'generated_by_ai': False,
                    'scraped_at': scraped_q.get('scraped_at', datetime.now().isoformat()),
                    'scraper_source': 'full_question_scraper',
                    'source_url': scraped_q.get('source_url'),
                    'tags': [str(scraped_q.get('exam_board', 'UPSC')).lower()],
                    'correct_attempts': 0,
                    'total_attempts': 0,
                    'version': 1,
                    'created_at': datetime.now().isoformat(),
                    'updated_at': datetime.now().isoformat()
                }
                
                # Insert question
                response = requests.post(f"{self.supabase_url}/rest/v1/questions?on_conflict=id",
                                       headers=self.headers, json=[question_data])
                
                if response.status_code not in [200, 201]:
                    logger.error(f"Failed to create question: {response.text}")
                    failed_count += 1
                    continue
                
                # Create choices
                choices = []
                for option in ['A', 'B', 'C', 'D', 'E']:
                    option_text = scraped_q.get(f'option_{option.lower()}')
                    if option_text and str(option_text).strip():
                        choice_data = {
                            'id': str(uuid.uuid4()),
                            'question_id': question_id,
                            'choice_text': str(option_text).strip(),
                            'is_correct': str(scraped_q.get('correct_answer')).strip().upper() == option,
                            'display_order': ord(option) - ord('A') + 1,
                            'created_at': datetime.now().isoformat(),
                            'updated_at': datetime.now().isoformat()
                        }
                        choices.append(choice_data)
                
                # Insert choices
                if choices:
                    response = requests.post(f"{self.supabase_url}/rest/v1/question_choices?on_conflict=id",
                                           headers=self.headers, json=choices)
                    
                    if response.status_code in [200, 201]:
                        migrated_count += 1
                        logger.info(f"Successfully migrated question {i+1}")
                    else:
                        logger.error(f"Failed to create choices: {response.text}")
                        failed_count += 1
                else:
                    failed_count += 1
                    logger.error(f"No valid choices for question {i+1}")
                    
            except Exception as e:
                logger.error(f"Error processing question {i+1}: {e}")
                failed_count += 1
        
        logger.info(f"Migration completed: {migrated_count} successful, {failed_count} failed")
        return migrated_count, failed_count

def main():
    """Main migration function"""
    parser = argparse.ArgumentParser(description='Migrate scraped CSV data into Supabase website schema')
    parser.add_argument('--csv', dest='csv_path', default=None, help='Path to CSV file (default: scrapped_data/csv/complete_question_set.csv)')
    parser.add_argument('--limit', dest='limit', type=int, default=None, help='Limit number of questions to migrate (for testing)')
    args = parser.parse_args()

    print("🔄 StudentMCQ Schema Migration")
    print("Converting scraped data to website database schema...")
    print("="*60)
    
    converter = SchemaConverter(csv_file=args.csv_path)
    
    # Load scraped data
    scraped_questions = converter.load_scraped_data()
    if not scraped_questions:
        print("❌ No scraped data to migrate")
        return False
    
    # Get existing schema data
    print("📋 Loading existing database structure...")
    converter.get_existing_data()
    
    # Start migration
    total = len(scraped_questions)
    print(f"🚀 Starting migration of {total} questions...")
    migrated, failed = converter.migrate_questions(scraped_questions, limit=args.limit)
    
    print("\n" + "="*60)
    print("🎉 MIGRATION COMPLETED!")
    print("="*60)
    print(f"✅ Successfully migrated: {migrated} questions")
    print(f"❌ Failed: {failed} questions")
    success_rate = (migrated/(migrated+failed)*100) if (migrated+failed) > 0 else 0.0
    print(f"📊 Success rate: {success_rate:.1f}%")
    
    if migrated > 0:
        print("\n🚀 Your website now has real questions!")
        print("🔗 Check your admin dashboard to see the new questions")
        print("📝 Students can now take practice exams with real data")
    
    return migrated > 0

if __name__ == "__main__":
    main()

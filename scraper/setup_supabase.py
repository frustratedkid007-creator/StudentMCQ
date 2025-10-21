#!/usr/bin/env python3
"""
Complete Supabase setup: Create table and upload questions
"""
import requests
import pandas as pd
import os
from datetime import datetime
import json
from dotenv import load_dotenv

class SupabaseSetup:
    def __init__(self):
        load_dotenv()
        self.supabase_url = os.getenv('SUPABASE_URL')
        self.supabase_key = os.getenv('SUPABASE_KEY') or os.getenv('SUPABASE_SERVICE_ROLE_KEY')
        if not self.supabase_url or not self.supabase_key:
            raise RuntimeError('SUPABASE_URL and SUPABASE_KEY must be set')
        
        self.headers = {
            'apikey': self.supabase_key,
            'Authorization': f'Bearer {self.supabase_key}',
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        }
        
        self.csv_file = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'scrapped_data', 'csv', 'mock_exam_50_questions.csv'))
    
    def test_connection(self):
        """Test connection to Supabase"""
        try:
            url = f"{self.supabase_url}/rest/v1/"
            response = requests.get(url, headers=self.headers)
            if response.status_code == 200:
                print("✅ Successfully connected to Supabase!")
                return True
            else:
                print(f"❌ Connection failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Connection error: {e}")
            return False
    
    def create_table_via_api(self):
        """Create the questions table using Supabase REST API"""
        # First, let's try to check if table exists by querying it
        try:
            url = f"{self.supabase_url}/rest/v1/questions"
            response = requests.get(url + "?limit=1", headers=self.headers)
            
            if response.status_code == 200:
                print("✅ Table 'questions' already exists!")
                return True
            elif response.status_code == 404:
                print("⚠️ Table 'questions' doesn't exist. Need to create it manually.")
                return self.show_manual_setup()
            else:
                print(f"❌ Error checking table: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Error checking table: {e}")
            return False
    
    def show_manual_setup(self):
        """Show manual setup instructions for Supabase"""
        print("\n" + "="*80)
        print("🛠️  MANUAL SUPABASE TABLE SETUP REQUIRED")
        print("="*80)
        print("Please follow these steps:")
        print()
        print("1. Open your Supabase dashboard:")
        print(f"   {self.supabase_url}/project/default/editor")
        print()
        print("2. Click on 'SQL Editor' in the left sidebar")
        print()
        print("3. Copy and paste this SQL command:")
        print()
        print("-" * 80)
        
        sql_schema = '''-- Create questions table for StudentMCQ
CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    exam_board TEXT NOT NULL,
    exam_type TEXT,
    exam_name TEXT,
    year INTEGER,
    subject TEXT,
    section TEXT,
    question_number INTEGER,
    question_text TEXT NOT NULL,
    option_a TEXT,
    option_b TEXT,
    option_c TEXT,
    option_d TEXT,
    option_e TEXT,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    difficulty_level TEXT,
    topic TEXT,
    marks FLOAT DEFAULT 1.0,
    negative_marks FLOAT DEFAULT 0.0,
    source_url TEXT,
    scraped_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_questions_exam_board ON questions(exam_board);
CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_questions_year ON questions(year);

-- Add Row Level Security (RLS)
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- Create policy to allow read access to all users
CREATE POLICY "Allow read access to questions" ON questions
    FOR SELECT USING (true);

-- Allow INSERT for anon users (for uploading questions)
CREATE POLICY "Allow anon insert questions" ON questions
    FOR INSERT WITH CHECK (true);'''
        
        print(sql_schema)
        print("-" * 80)
        print()
        print("4. Click 'Run' to execute the SQL")
        print("5. Come back here and press Enter to continue...")
        
        input("Press Enter after you've created the table in Supabase...")
        return True
    
    def load_questions(self):
        """Load questions from CSV"""
        if not os.path.exists(self.csv_file):
            print(f"❌ CSV file not found: {self.csv_file}")
            return None
        
        try:
            df = pd.read_csv(self.csv_file)
            print(f"📊 Loaded {len(df)} questions from CSV")
            
            # Clean data for JSON upload
            df = df.where(pd.notnull(df), None)
            questions = df.to_dict('records')
            
            # Fix timestamps
            for question in questions:
                if question.get('scraped_at'):
                    try:
                        parsed_time = datetime.fromisoformat(question['scraped_at'].replace('Z', '+00:00'))
                        question['scraped_at'] = parsed_time.isoformat()
                    except:
                        question['scraped_at'] = datetime.now().isoformat()
            
            return questions
            
        except Exception as e:
            print(f"❌ Error loading CSV: {e}")
            return None
    
    def upload_questions(self, questions):
        """Upload questions using REST API"""
        if not questions:
            return False
        
        print(f"🔄 Uploading {len(questions)} questions...")
        
        # Upload in smaller batches for stability
        batch_size = 5
        uploaded_count = 0
        
        for i in range(0, len(questions), batch_size):
            batch = questions[i:i + batch_size]
            batch_num = i // batch_size + 1
            
            try:
                url = f"{self.supabase_url}/rest/v1/questions"
                response = requests.post(url, headers=self.headers, json=batch)
                
                if response.status_code in [200, 201]:
                    uploaded_count += len(batch)
                    print(f"✅ Uploaded batch {batch_num}: {len(batch)} questions")
                else:
                    print(f"❌ Failed batch {batch_num}: {response.status_code}")
                    print(f"Response: {response.text}")
                    
            except Exception as e:
                print(f"❌ Error uploading batch {batch_num}: {e}")
        
        print(f"\n🎉 Upload completed: {uploaded_count}/{len(questions)} questions")
        return uploaded_count > 0
    
    def verify_upload(self):
        """Verify the upload worked"""
        try:
            url = f"{self.supabase_url}/rest/v1/questions"
            response = requests.get(url + "?limit=5", headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                print(f"\n✅ Verification: Found {len(data)} sample questions in database")
                
                if data:
                    first_q = data[0]
                    print("📋 Sample question:")
                    print(f"   ID: {first_q.get('id')}")
                    print(f"   Question: {first_q.get('question_text')[:60]}...")
                    print(f"   Answer: {first_q.get('correct_answer')}")
                return True
            else:
                print(f"❌ Verification failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Verification error: {e}")
            return False
    
    def get_stats(self):
        """Get database statistics"""
        try:
            url = f"{self.supabase_url}/rest/v1/questions"
            
            # Get all questions for stats
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                total = len(data)
                
                # Calculate distributions
                subjects = {}
                difficulties = {}
                
                for q in data:
                    subject = q.get('subject', 'Unknown')
                    difficulty = q.get('difficulty_level', 'Unknown')
                    subjects[subject] = subjects.get(subject, 0) + 1
                    difficulties[difficulty] = difficulties.get(difficulty, 0) + 1
                
                print(f"\n📊 Database Statistics:")
                print(f"   Total Questions: {total}")
                print(f"   Subjects: {len(subjects)} different")
                print(f"   Difficulty Levels: {len(difficulties)} different")
                
                print("   Top Subjects:")
                for subject, count in sorted(subjects.items(), key=lambda x: x[1], reverse=True)[:5]:
                    print(f"     - {subject}: {count} questions")
                
                print("   Difficulty Distribution:")
                for diff, count in sorted(difficulties.items()):
                    print(f"     - {diff}: {count} questions")
                
                return True
            else:
                print(f"❌ Stats error: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Stats error: {e}")
            return False

def main():
    """Main setup function"""
    print("🚀 StudentMCQ - Complete Supabase Setup")
    print("This will set up your database and upload 50 questions.")
    print("="*60)
    
    setup = SupabaseSetup()
    
    # Test connection
    if not setup.test_connection():
        return False
    
    # Check/create table
    if not setup.create_table_via_api():
        return False
    
    # Load questions
    questions = setup.load_questions()
    if not questions:
        return False
    
    # Upload questions
    print(f"\n📋 Ready to upload {len(questions)} questions")
    proceed = input("Continue with upload? (Y/n): ").strip().lower()
    
    if proceed in ['', 'y', 'yes']:
        success = setup.upload_questions(questions)
        
        if success:
            setup.verify_upload()
            setup.get_stats()
            
            print("\n🎉 SUCCESS! Your StudentMCQ database is ready!")
            print("🔗 Dashboard: https://lcnjjcdxelwzgvqpqakd.supabase.co/project/default/editor")
            print("📊 Your website can now connect to this data!")
            return True
        else:
            print("❌ Upload failed.")
            return False
    else:
        print("Setup cancelled.")
        return False

if __name__ == "__main__":
    main()
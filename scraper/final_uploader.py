#!/usr/bin/env python3
"""
Final Supabase uploader with UUID generation
"""
import requests
import pandas as pd
import numpy as np
import os
import uuid
from datetime import datetime
import json
from dotenv import load_dotenv

class FinalSupabaseUploader:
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
    
    def clean_data_for_json(self, data):
        """Clean data to be JSON serializable"""
        if isinstance(data, dict):
            return {key: self.clean_data_for_json(value) for key, value in data.items()}
        elif isinstance(data, list):
            return [self.clean_data_for_json(item) for item in data]
        elif pd.isna(data) or data is np.nan:
            return None
        elif isinstance(data, np.float64) and np.isnan(data):
            return None
        elif isinstance(data, float) and (np.isnan(data) or np.isinf(data)):
            return None
        elif data == '':
            return None
        else:
            return data
    
    def load_and_clean_questions(self):
        """Load and clean questions with UUID generation"""
        if not os.path.exists(self.csv_file):
            print(f"❌ CSV file not found: {self.csv_file}")
            return None
        
        try:
            df = pd.read_csv(self.csv_file)
            print(f"📊 Loaded {len(df)} questions from CSV")
            
            # Replace all NaN values
            df = df.replace({np.nan: None, '': None, 'nan': None, 'NaN': None})
            
            questions = df.to_dict('records')
            cleaned_questions = []
            
            for i, question in enumerate(questions):
                cleaned_question = self.clean_data_for_json(question)
                
                # Generate proper UUID for id field (don't use the CSV id)
                cleaned_question['id'] = str(uuid.uuid4())
                
                # Keep original ID as a reference field
                if cleaned_question.get('id') != str(uuid.uuid4()):
                    cleaned_question['original_id'] = question.get('id', f'question_{i+1}')
                
                # Ensure required fields
                if not cleaned_question.get('exam_board'):
                    cleaned_question['exam_board'] = 'UPSC'
                
                if not cleaned_question.get('question_text'):
                    print(f"⚠️ Skipping question {i+1} - missing question text")
                    continue
                
                if not cleaned_question.get('correct_answer'):
                    print(f"⚠️ Skipping question {i+1} - missing correct answer")
                    continue
                
                # Fix timestamp
                if cleaned_question.get('scraped_at'):
                    try:
                        parsed_time = datetime.fromisoformat(str(cleaned_question['scraped_at']).replace('Z', '+00:00'))
                        cleaned_question['scraped_at'] = parsed_time.isoformat()
                    except:
                        cleaned_question['scraped_at'] = datetime.now().isoformat()
                else:
                    cleaned_question['scraped_at'] = datetime.now().isoformat()
                
                # Set default numeric values
                if cleaned_question.get('marks') is None:
                    cleaned_question['marks'] = 1.0
                if cleaned_question.get('negative_marks') is None:
                    cleaned_question['negative_marks'] = 0.0
                if cleaned_question.get('year') is None:
                    cleaned_question['year'] = 2024
                if cleaned_question.get('question_number') is None:
                    cleaned_question['question_number'] = i + 1
                
                # Remove the original problematic id and any other fields that might cause issues
                keys_to_remove = []
                for key, value in cleaned_question.items():
                    if value is None or value == '':
                        keys_to_remove.append(key)
                
                # Don't remove essential fields even if None
                essential_fields = ['id', 'exam_board', 'question_text', 'correct_answer']
                keys_to_remove = [k for k in keys_to_remove if k not in essential_fields]
                
                for key in keys_to_remove:
                    del cleaned_question[key]
                
                cleaned_questions.append(cleaned_question)
            
            print(f"✅ Cleaned {len(cleaned_questions)} questions with UUIDs")
            return cleaned_questions
            
        except Exception as e:
            print(f"❌ Error loading/cleaning CSV: {e}")
            return None
    
    def upload_questions(self, questions):
        """Upload questions one by one for better error handling"""
        if not questions:
            return False
        
        print(f"🔄 Uploading {len(questions)} questions...")
        
        uploaded_count = 0
        failed_count = 0
        
        for i, question in enumerate(questions):
            try:
                # Test JSON serialization first
                json_test = json.dumps([question])
                
                url = f"{self.supabase_url}/rest/v1/questions"
                response = requests.post(url, headers=self.headers, json=[question])
                
                if response.status_code in [200, 201]:
                    uploaded_count += 1
                    if (i + 1) % 10 == 0:  # Progress every 10 questions
                        print(f"✅ Uploaded {i + 1}/{len(questions)} questions")
                else:
                    failed_count += 1
                    print(f"❌ Failed question {i + 1}: {response.status_code}")
                    print(f"Response: {response.text}")
                    
            except Exception as e:
                failed_count += 1
                print(f"❌ Error uploading question {i + 1}: {e}")
                print(f"Question sample: {question.get('question_text', 'Unknown')[:50]}...")
        
        print(f"\n🎉 Upload Summary:")
        print(f"   ✅ Successful: {uploaded_count}")
        print(f"   ❌ Failed: {failed_count}")
        print(f"   📊 Total: {len(questions)}")
        
        return uploaded_count > 0
    
    def verify_and_stats(self):
        """Verify and show database stats"""
        try:
            url = f"{self.supabase_url}/rest/v1/questions"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                all_data = response.json()
                total = len(all_data)
                
                print(f"\n📊 Database Statistics:")
                print(f"   Total Questions: {total}")
                
                if all_data:
                    # Show sample question
                    sample_q = all_data[0]
                    print(f"\n📋 Sample question from database:")
                    print(f"   ID: {sample_q.get('id')}")
                    print(f"   Question: {sample_q.get('question_text')[:80]}...")
                    print(f"   Answer: {sample_q.get('correct_answer')}")
                    print(f"   Subject: {sample_q.get('subject')}")
                    
                    # Subject distribution
                    subjects = {}
                    for q in all_data:
                        subject = q.get('subject', 'Unknown')
                        subjects[subject] = subjects.get(subject, 0) + 1
                    
                    print(f"\n📈 Top subjects:")
                    for subject, count in sorted(subjects.items(), key=lambda x: x[1], reverse=True)[:5]:
                        print(f"   {subject}: {count} questions")
                
                return True
            else:
                print(f"❌ Database query failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Stats error: {e}")
            return False

def main():
    """Main upload function"""
    print("🚀 StudentMCQ - Final Supabase Uploader (UUID Compatible)")
    print("This will upload your 50 questions with proper UUID handling.")
    print("="*70)
    
    uploader = FinalSupabaseUploader()
    
    # Test connection
    try:
        test_url = f"{uploader.supabase_url}/rest/v1/"
        response = requests.get(test_url, headers=uploader.headers)
        if response.status_code == 200:
            print("✅ Connected to Supabase successfully!")
        else:
            print(f"❌ Connection issue: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return False
    
    # Load questions
    questions = uploader.load_and_clean_questions()
    if not questions:
        return False
    
    # Show sample
    sample = questions[0]
    print(f"\n📋 Sample cleaned question:")
    print(f"   UUID: {sample.get('id')}")
    print(f"   Question: {sample.get('question_text')[:60]}...")
    print(f"   Answer: {sample.get('correct_answer')}")
    print(f"   Subject: {sample.get('subject')}")
    
    # Confirm upload
    print(f"\n📤 Ready to upload {len(questions)} questions to Supabase")
    proceed = input("Continue with upload? (Y/n): ").strip().lower()
    
    if proceed in ['', 'y', 'yes']:
        success = uploader.upload_questions(questions)
        
        if success:
            print("\n🔍 Verifying upload...")
            uploader.verify_and_stats()
            
            print("\n🎉 SUCCESS! Your questions are now in Supabase!")
            print("🔗 View in dashboard: https://lcnjjcdxelwzgvqpqakd.supabase.co/project/default/editor")
            print("📊 Your website can now connect and use this data!")
            
            # Show connection details for website
            print(f"\n🔧 Connection details for your website:")
            print(f"   URL: {uploader.supabase_url}")
            print(f"   Anon Key: {uploader.supabase_key[:20]}...")
            
            return True
        else:
            print("❌ Upload failed. Check the errors above.")
            return False
    else:
        print("Upload cancelled.")
        return False

if __name__ == "__main__":
    main()
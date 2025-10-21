#!/usr/bin/env python3
"""
Fixed Supabase uploader with proper NaN handling
"""
import requests
import pandas as pd
import numpy as np
import os
from datetime import datetime
import json

class FixedSupabaseUploader:
    def __init__(self):
        self.supabase_url = 'https://lcnjjcdxelwzgvqpqakd.supabase.co'
        self.supabase_key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjbmpqY2R4ZWx3emd2cXBxYWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NjEwNDMsImV4cCI6MjA3NjQzNzA0M30.NPTp6m12-IxJztpaPZXXG7WWKBJ_P7mtFWI5PdofMDM'
        
        self.headers = {
            'apikey': self.supabase_key,
            'Authorization': f'Bearer {self.supabase_key}',
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        }
        
        self.csv_file = r'C:\Users\PC\Documents\Projects\StudentsMCQ\scrapped_data\csv\mock_exam_50_questions.csv'
    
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
    
    def test_connection(self):
        """Test connection"""
        try:
            url = f"{self.supabase_url}/rest/v1/"
            response = requests.get(url, headers=self.headers)
            return response.status_code == 200
        except:
            return False
    
    def load_and_clean_questions(self):
        """Load and thoroughly clean questions from CSV"""
        if not os.path.exists(self.csv_file):
            print(f"❌ CSV file not found: {self.csv_file}")
            return None
        
        try:
            # Load CSV
            df = pd.read_csv(self.csv_file)
            print(f"📊 Loaded {len(df)} questions from CSV")
            
            # Replace all NaN, empty strings, and problematic values
            df = df.replace({np.nan: None, '': None, 'nan': None, 'NaN': None})
            
            # Convert to dict
            questions = df.to_dict('records')
            
            # Deep clean each question
            cleaned_questions = []
            for i, question in enumerate(questions):
                cleaned_question = self.clean_data_for_json(question)
                
                # Ensure required fields are not None
                if not cleaned_question.get('id'):
                    cleaned_question['id'] = f"question_{i+1:03d}"
                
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
                
                # Ensure numeric fields are proper
                if cleaned_question.get('marks') is None:
                    cleaned_question['marks'] = 1.0
                if cleaned_question.get('negative_marks') is None:
                    cleaned_question['negative_marks'] = 0.0
                if cleaned_question.get('year') is None:
                    cleaned_question['year'] = 2024
                if cleaned_question.get('question_number') is None:
                    cleaned_question['question_number'] = i + 1
                
                cleaned_questions.append(cleaned_question)
            
            print(f"✅ Cleaned {len(cleaned_questions)} questions ready for upload")
            return cleaned_questions
            
        except Exception as e:
            print(f"❌ Error loading/cleaning CSV: {e}")
            return None
    
    def upload_questions(self, questions):
        """Upload questions with better error handling"""
        if not questions:
            return False
        
        print(f"🔄 Uploading {len(questions)} questions...")
        
        batch_size = 5
        uploaded_count = 0
        
        for i in range(0, len(questions), batch_size):
            batch = questions[i:i + batch_size]
            batch_num = i // batch_size + 1
            
            try:
                # Verify each question in batch is JSON serializable
                json_test = json.dumps(batch)  # Test serialization
                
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
                # Debug: print the problematic batch
                print(f"Debug - Batch {batch_num} sample:")
                if batch:
                    sample = {k: v for k, v in batch[0].items() if k in ['id', 'question_text', 'marks']}
                    print(f"  Sample question: {sample}")
        
        print(f"\n🎉 Upload completed: {uploaded_count}/{len(questions)} questions")
        return uploaded_count > 0
    
    def verify_and_stats(self):
        """Verify upload and show stats"""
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
                    print(f"   Question: {first_q.get('question_text')[:80]}...")
                    print(f"   Answer: {first_q.get('correct_answer')}")
                
                # Get total count
                response_all = requests.get(url, headers=self.headers)
                if response_all.status_code == 200:
                    all_data = response_all.json()
                    print(f"\n📊 Total questions in database: {len(all_data)}")
                    
                    # Show subject distribution
                    subjects = {}
                    for q in all_data:
                        subject = q.get('subject', 'Unknown')
                        subjects[subject] = subjects.get(subject, 0) + 1
                    
                    print("📈 Subject distribution:")
                    for subject, count in sorted(subjects.items(), key=lambda x: x[1], reverse=True)[:5]:
                        print(f"   {subject}: {count} questions")
                
                return True
            else:
                print(f"❌ Verification failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Verification error: {e}")
            return False

def main():
    """Main function"""
    print("🚀 StudentMCQ - Fixed Supabase Uploader")
    print("This will properly clean and upload your 50 questions.")
    print("="*60)
    
    uploader = FixedSupabaseUploader()
    
    # Test connection
    print("🔗 Testing connection to Supabase...")
    if not uploader.test_connection():
        print("❌ Connection failed")
        return False
    print("✅ Connected successfully!")
    
    # Load and clean questions
    questions = uploader.load_and_clean_questions()
    if not questions:
        return False
    
    # Show sample cleaned question
    print("\\n📋 Sample cleaned question:")
    sample = questions[0]
    for key in ['id', 'question_text', 'correct_answer', 'marks', 'subject']:
        print(f"   {key}: {sample.get(key)}")
    
    # Upload
    print(f"\\n📤 Ready to upload {len(questions)} cleaned questions")
    proceed = input("Continue? (Y/n): ").strip().lower()
    
    if proceed in ['', 'y', 'yes']:
        success = uploader.upload_questions(questions)
        
        if success:
            uploader.verify_and_stats()
            print("\\n🎉 SUCCESS! Your questions are now in Supabase!")
            print("🔗 View at: https://lcnjjcdxelwzgvqpqakd.supabase.co/project/default/editor")
            return True
        else:
            print("❌ Upload failed")
            return False
    else:
        print("Upload cancelled")
        return False

if __name__ == "__main__":
    main()
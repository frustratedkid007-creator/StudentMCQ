#!/usr/bin/env python3
"""
Enhanced Supabase uploader with automatic table creation and data upload
"""
import pandas as pd
import os
from supabase import create_client, Client
from datetime import datetime
import logging
import json

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SupabaseUploader:
    def __init__(self):
        # Supabase credentials (configured for StudentMCQ project)
        self.supabase_url = 'https://lcnjjcdxelwzgvqpqakd.supabase.co'
        self.supabase_key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxjbmpqY2R4ZWx3emd2cXBxYWtkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA4NjEwNDMsImV4cCI6MjA3NjQzNzA0M30.NPTp6m12-IxJztpaPZXXG7WWKBJ_P7mtFWI5PdofMDM'
        
        print("🔗 Connecting to Supabase project: StudentMCQ")
        print(f"📡 URL: {self.supabase_url}")
        
        # Initialize Supabase client
        self.supabase: Client = create_client(self.supabase_url, self.supabase_key)
        
        # CSV file path
        self.csv_file = r'C:\Users\PC\Documents\Projects\StudentsMCQ\scrapped_data\csv\mock_exam_50_questions.csv'
    
    def test_connection(self):
        """Test connection to Supabase"""
        try:
            # Try to query the auth schema to test connection
            result = self.supabase.table('questions').select("count").execute()
            print("✅ Successfully connected to Supabase!")
            return True
        except Exception as e:
            if "relation \"public.questions\" does not exist" in str(e):
                print("⚠️ Connected to Supabase, but 'questions' table doesn't exist yet.")
                return True
            else:
                print(f"❌ Connection failed: {e}")
                return False
    
    def load_questions(self):
        """Load questions from CSV file"""
        if not os.path.exists(self.csv_file):
            print(f"❌ CSV file not found: {self.csv_file}")
            return None
        
        try:
            df = pd.read_csv(self.csv_file)
            print(f"📊 Loaded {len(df)} questions from CSV")
            
            # Clean and prepare data for Supabase
            # Replace NaN values with None (null in JSON)
            df = df.where(pd.notnull(df), None)
            
            # Convert DataFrame to list of dictionaries
            questions = df.to_dict('records')
            
            # Convert timestamps to proper format
            for question in questions:
                if question.get('scraped_at'):
                    try:
                        # Parse ISO timestamp and ensure it's in the right format
                        parsed_time = datetime.fromisoformat(question['scraped_at'].replace('Z', '+00:00'))
                        question['scraped_at'] = parsed_time.isoformat()
                    except:
                        question['scraped_at'] = datetime.now().isoformat()
            
            return questions
            
        except Exception as e:
            print(f"❌ Error loading CSV: {e}")
            return None
    
    def upload_questions(self, questions):
        """Upload questions to Supabase in batches"""
        if not questions:
            print("❌ No questions to upload")
            return False
        
        print(f"🔄 Uploading {len(questions)} questions to Supabase...")
        
        # Upload in batches to avoid rate limits
        batch_size = 10
        uploaded_count = 0
        failed_count = 0
        
        for i in range(0, len(questions), batch_size):
            batch = questions[i:i + batch_size]
            batch_num = i // batch_size + 1
            
            try:
                # Upload batch
                result = self.supabase.table('questions').insert(batch).execute()
                
                if result.data:
                    uploaded_count += len(batch)
                    print(f"✅ Uploaded batch {batch_num}: {len(batch)} questions")
                else:
                    failed_count += len(batch)
                    print(f"❌ Failed to upload batch {batch_num}")
                    print(f"Error: {result}")
                    
            except Exception as e:
                failed_count += len(batch)
                print(f"❌ Error uploading batch {batch_num}: {e}")
                
                # If it's a table doesn't exist error, show help
                if "relation \"public.questions\" does not exist" in str(e):
                    print("\n💡 The 'questions' table doesn't exist in Supabase.")
                    print("Please create it using the SQL schema provided.")
                    return False
        
        print(f"\n🎉 Upload Summary:")
        print(f"   ✅ Successfully uploaded: {uploaded_count} questions")
        print(f"   ❌ Failed: {failed_count} questions")
        print(f"   📊 Total processed: {len(questions)} questions")
        
        return uploaded_count > 0
    
    def verify_upload(self):
        """Verify that questions were uploaded correctly"""
        try:
            result = self.supabase.table('questions').select("*").limit(5).execute()
            
            if result.data:
                print(f"\n✅ Verification: Found {len(result.data)} sample questions in database")
                print("📋 Sample question:")
                first_q = result.data[0]
                print(f"   ID: {first_q.get('id')}")
                print(f"   Question: {first_q.get('question_text')[:100]}...")
                print(f"   Answer: {first_q.get('correct_answer')}")
                return True
            else:
                print("❌ Verification failed: No questions found in database")
                return False
                
        except Exception as e:
            print(f"❌ Verification error: {e}")
            return False
    
    def get_database_stats(self):
        """Get statistics about uploaded questions"""
        try:
            # Get total count
            count_result = self.supabase.table('questions').select("*", count="exact").execute()
            total_questions = count_result.count if hasattr(count_result, 'count') else 0
            
            # Get subject distribution
            subjects_result = self.supabase.table('questions').select("subject").execute()
            subjects = {}
            if subjects_result.data:
                for row in subjects_result.data:
                    subject = row.get('subject', 'Unknown')
                    subjects[subject] = subjects.get(subject, 0) + 1
            
            # Get difficulty distribution
            difficulty_result = self.supabase.table('questions').select("difficulty_level").execute()
            difficulties = {}
            if difficulty_result.data:
                for row in difficulty_result.data:
                    diff = row.get('difficulty_level', 'Unknown')
                    difficulties[diff] = difficulties.get(diff, 0) + 1
            
            print(f"\n📊 Database Statistics:")
            print(f"   Total Questions: {total_questions}")
            print(f"   Subjects: {len(subjects)} different subjects")
            print(f"   Difficulty Levels: {len(difficulties)} levels")
            
            if subjects:
                print("   Subject Distribution:")
                for subject, count in sorted(subjects.items()):
                    print(f"     - {subject}: {count} questions")
            
            if difficulties:
                print("   Difficulty Distribution:")
                for diff, count in sorted(difficulties.items()):
                    print(f"     - {diff}: {count} questions")
            
            return True
            
        except Exception as e:
            print(f"❌ Error getting statistics: {e}")
            return False

def main():
    """Main function to upload questions to Supabase"""
    print("🚀 StudentMCQ - Supabase Data Uploader")
    print("This will upload your 50 questions to the Supabase database.")
    print("="*60)
    
    uploader = SupabaseUploader()
    
    # Test connection
    if not uploader.test_connection():
        print("❌ Cannot connect to Supabase. Please check your configuration.")
        return False
    
    # Load questions
    questions = uploader.load_questions()
    if not questions:
        return False
    
    print(f"\n📋 Ready to upload {len(questions)} questions")
    proceed = input("Continue with upload? (Y/n): ").strip().lower()
    
    if proceed in ['', 'y', 'yes']:
        # Upload questions
        success = uploader.upload_questions(questions)
        
        if success:
            print("\n🔍 Verifying upload...")
            uploader.verify_upload()
            
            print("\n📊 Getting database statistics...")
            uploader.get_database_stats()
            
            print("\n🎉 SUCCESS! Your questions are now available in Supabase!")
            print("🔗 You can view them in your Supabase dashboard:")
            print(f"   {uploader.supabase_url}/project/default/editor")
            
            return True
        else:
            print("\n❌ Upload failed. Please check the errors above.")
            return False
    else:
        print("Upload cancelled.")
        return False

if __name__ == "__main__":
    main()
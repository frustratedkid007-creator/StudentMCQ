#!/usr/bin/env python3
"""
Simple script to upload question data to Supabase
"""
import pandas as pd
import os
from supabase import create_client, Client
from datetime import datetime
import logging
from dotenv import load_dotenv

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def upload_questions_to_supabase():
    """
    Upload questions to Supabase database
    
    Before running:
    1. Install: pip install supabase
    2. Set environment variables:
       - SUPABASE_URL=your_supabase_project_url
       - SUPABASE_KEY=your_supabase_anon_key
    """
    
    # Load .env if present
    load_dotenv()
    
    # Supabase credentials (configured for StudentMCQ project)
    supabase_url = os.getenv('SUPABASE_URL')
    supabase_key = os.getenv('SUPABASE_KEY') or os.getenv('SUPABASE_SERVICE_ROLE_KEY')
    if not supabase_url or not supabase_key:
        logger.error('SUPABASE_URL and SUPABASE_KEY must be set in environment or .env')
        return False
    
    print(f"🔗 Connecting to Supabase project: StudentMCQ")
    print(f"📡 URL: {supabase_url}")
    
    # Initialize Supabase client
    supabase: Client = create_client(supabase_url, supabase_key)
    
    # Read the CSV file
    csv_file = os.path.join('C:', 'Users', 'PC', 'Documents', 'Projects', 'StudentsMCQ', 'scrapped_data', 'csv', 'mock_exam_50_questions.csv')
    
    if not os.path.exists(csv_file):
        print(f"❌ CSV file not found: {csv_file}")
        return False
    
    try:
        # Load questions from CSV
        df = pd.read_csv(csv_file)
        print(f"📊 Loaded {len(df)} questions from CSV")
        
        # Convert DataFrame to list of dictionaries for Supabase
        questions = df.to_dict('records')
        
        # Create the table if it doesn't exist (you may need to do this manually in Supabase)
        print("🔄 Uploading questions to Supabase...")
        
        # Upload in batches of 10 to avoid rate limits
        batch_size = 10
        uploaded_count = 0
        
        for i in range(0, len(questions), batch_size):
            batch = questions[i:i + batch_size]
            
            # Upload batch
            result = supabase.table('questions').insert(batch).execute()
            
            if result.data:
                uploaded_count += len(batch)
                print(f"✅ Uploaded batch {i//batch_size + 1}: {len(batch)} questions")
            else:
                print(f"❌ Failed to upload batch {i//batch_size + 1}")
                print(f"Error: {result}")
        
        print(f"🎉 Successfully uploaded {uploaded_count}/{len(questions)} questions to Supabase!")
        return True
        
    except Exception as e:
        print(f"❌ Error uploading to Supabase: {e}")
        return False

def create_supabase_schema():
    """
    Print SQL schema for creating the questions table in Supabase
    """
    schema_sql = """
-- Create questions table in Supabase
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

-- Create policy to allow insert/update for authenticated users
CREATE POLICY "Allow authenticated users to manage questions" ON questions
    USING (auth.role() = 'authenticated');
"""
    
    print("📋 Supabase SQL Schema:")
    print("="*60)
    print(schema_sql)
    print("="*60)
    print("Copy and paste this SQL into your Supabase SQL editor to create the table.")

def main():
    """Main function"""
    print("🚀 Supabase Question Uploader")
    print("This will upload your scraped questions to Supabase.")
    
    choice = input("\nWhat would you like to do?\n1. Show SQL schema (recommended first)\n2. Upload questions to Supabase\n3. Both\n\nChoice (1-3): ").strip() or "1"
    
    if choice == "1":
        create_supabase_schema()
    elif choice == "2":
        upload_questions_to_supabase()
    else:  # choice == "3"
        create_supabase_schema()
        proceed = input("\nDid you create the table in Supabase? (y/N): ").strip().lower()
        if proceed == 'y':
            upload_questions_to_supabase()
        else:
            print("Please create the table first, then run option 2.")

if __name__ == "__main__":
    main()
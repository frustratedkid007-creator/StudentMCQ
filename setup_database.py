#!/usr/bin/env python3
"""
Setup database schema using Python supabase client
"""
import os
import uuid
from datetime import datetime
from dotenv import load_dotenv

def install_supabase_client():
    """Install supabase Python client"""
    import subprocess
    import sys
    
    try:
        import supabase
        print("✅ Supabase client already installed")
        return True
    except ImportError:
        print("📦 Installing supabase Python client...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "supabase"])
            print("✅ Supabase client installed successfully")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to install supabase client: {e}")
            return False

def setup_database():
    """Setup database tables and initial data"""
    if not install_supabase_client():
        return False
    
    from supabase import create_client, Client
    
    load_dotenv()
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    
    if not url or not key:
        print("❌ Missing SUPABASE_URL or SUPABASE_KEY")
        return False
    
    try:
        supabase: Client = create_client(url, key)
        print("✅ Connected to Supabase")
    except Exception as e:
        print(f"❌ Failed to connect to Supabase: {e}")
        return False
    
    # Create sample exam data
    print("🔄 Creating sample exam structure...")
    
    try:
        # Create UPSC exam
        exam_data = {
            "id": str(uuid.uuid4()),
            "name": "UPSC",
            "slug": "upsc",
            "category": "upsc",
            "full_name": "Union Public Service Commission",
            "description": "UPSC Civil Services Examination questions",
            "is_active": True,
            "featured": True,
            "display_order": 1,
            "total_questions": 0
        }
        
        # Check if exam already exists
        existing_exam = supabase.table("exams").select("id").eq("slug", "upsc").execute()
        
        if not existing_exam.data:
            exam_result = supabase.table("exams").insert(exam_data).execute()
            if exam_result.data:
                exam_id = exam_result.data[0]["id"]
                print(f"✅ Created UPSC exam with ID: {exam_id}")
            else:
                print("❌ Failed to create UPSC exam")
                return False
        else:
            exam_id = existing_exam.data[0]["id"]
            print(f"✅ UPSC exam already exists with ID: {exam_id}")
        
        # Create sample subject
        subject_data = {
            "id": str(uuid.uuid4()),
            "exam_id": exam_id,
            "name": "General Studies",
            "slug": "general_studies",
            "description": "General Studies questions",
            "is_active": True,
            "display_order": 1,
            "total_questions": 0
        }
        
        existing_subject = supabase.table("subjects").select("id").eq("exam_id", exam_id).eq("slug", "general_studies").execute()
        
        if not existing_subject.data:
            subject_result = supabase.table("subjects").insert(subject_data).execute()
            if subject_result.data:
                subject_id = subject_result.data[0]["id"]
                print(f"✅ Created General Studies subject with ID: {subject_id}")
            else:
                print("❌ Failed to create subject")
                return False
        else:
            subject_id = existing_subject.data[0]["id"]
            print(f"✅ General Studies subject already exists with ID: {subject_id}")
        
        print("🎉 Database setup completed successfully!")
        print("You can now run your migration script:")
        print("python scraper/migrate_to_website_schema.py --csv scrapped_data/csv/mock_exam_50_questions.csv --limit 5")
        
        return True
        
    except Exception as e:
        print(f"❌ Error setting up database: {e}")
        print("This might be because the tables don't exist yet.")
        print("You need to manually execute the SQL schema in Supabase dashboard first.")
        return False

def test_connection():
    """Test database connection and table accessibility"""
    if not install_supabase_client():
        return False
        
    from supabase import create_client, Client
    
    load_dotenv()
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    
    supabase: Client = create_client(url, key)
    
    tables = ["exams", "subjects", "topics", "questions", "question_choices"]
    
    print("🔍 Testing table accessibility...")
    
    all_good = True
    for table in tables:
        try:
            result = supabase.table(table).select("*").limit(1).execute()
            print(f"✅ Table '{table}' is accessible")
        except Exception as e:
            print(f"❌ Table '{table}' not accessible: {e}")
            all_good = False
    
    return all_good

if __name__ == "__main__":
    print("🚀 StudentsMCQ Database Setup")
    print("="*50)
    
    # First test if tables exist
    if test_connection():
        # If tables exist, set up sample data
        setup_database()
    else:
        print("\n" + "="*80)
        print("⚠️  TABLES DON'T EXIST - MANUAL SETUP REQUIRED")
        print("="*80)
        print("\nThe database tables haven't been created yet.")
        print("Please follow these steps:")
        print("\n1. Open Supabase dashboard:")
        print("   https://lcnjjcdxelwzgvqpqakd.supabase.co/project/default/editor")
        print("\n2. Go to SQL Editor")
        print("\n3. Copy and execute this SQL:")
        print("\n" + "-"*40)
        
        # Read and display the schema
        try:
            with open("scraper/sql/normalized_schema.sql", "r") as f:
                schema = f.read()
                print(schema)
        except:
            print("-- Could not read schema file --")
        
        print("-"*40)
        print("\n4. After executing the SQL, run this script again")
        print("\n   python setup_database.py")
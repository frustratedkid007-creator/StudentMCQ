#!/usr/bin/env python3
"""
Create database tables for StudentsMCQ using direct SQL execution
"""
import requests
import os
import uuid
from dotenv import load_dotenv

def execute_sql(sql_query, description="SQL query"):
    """Execute a SQL query via Supabase"""
    load_dotenv()
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    
    headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'application/json'
    }
    
    try:
        # Try to execute via a temporary function approach
        payload = {
            'sql': sql_query
        }
        
        # Alternative: Create tables by inserting into system tables (not recommended for production)
        # For now, let's create tables using the POST API with schema
        
        print(f"🔄 Executing: {description}")
        
        # Since direct SQL execution is not available, we'll create tables using the management approach
        # For now, let's use the supabase client or show manual instructions
        
        print("⚠️ Direct SQL execution not available via REST API")
        print("📋 Manual setup required in Supabase dashboard")
        
        return True
        
    except Exception as e:
        print(f"❌ Error executing {description}: {e}")
        return False

def create_sample_data():
    """Create some sample data to test the setup"""
    load_dotenv()
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    
    headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
    }
    
    # Create a sample exam
    exam_data = {
        'id': str(uuid.uuid4()),
        'name': 'UPSC',
        'slug': 'upsc',
        'category': 'upsc',
        'full_name': 'Union Public Service Commission',
        'description': 'UPSC Civil Services Examination',
        'is_active': True,
        'featured': True,
        'total_questions': 0,
        'display_order': 1
    }
    
    try:
        response = requests.post(f"{SUPABASE_URL}/rest/v1/exams", headers=headers, json=[exam_data])
        if response.status_code in [200, 201]:
            print("✅ Created sample UPSC exam")
            return exam_data['id']
        else:
            print(f"❌ Failed to create exam: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Error creating sample data: {e}")
        return None

def show_manual_setup():
    """Show manual setup instructions"""
    print("\n" + "="*80)
    print("🛠️  MANUAL SUPABASE SETUP INSTRUCTIONS")
    print("="*80)
    print("\nPlease follow these steps to set up your database:")
    print("\n1. Open your Supabase dashboard:")
    print("   https://lcnjjcdxelwzgvqpqakd.supabase.co/project/default/editor")
    print("\n2. Click on 'SQL Editor' in the left sidebar")
    print("\n3. Create a new query and copy-paste the following SQL:")
    print("\n" + "-"*80)
    
    schema_sql = """
-- StudentsMCQ Database Schema Setup
-- Execute this in Supabase SQL Editor

-- Create enums
CREATE TYPE IF NOT EXISTS exam_category AS ENUM ('ssc','banking','upsc','railway','state','engineering','other');
CREATE TYPE IF NOT EXISTS difficulty_level AS ENUM ('easy','medium','hard');
CREATE TYPE IF NOT EXISTS question_status AS ENUM ('draft','reviewed','published','rejected','archived');
CREATE TYPE IF NOT EXISTS ai_status AS ENUM ('draft','reviewed','published','rejected');

-- Create tables
CREATE TABLE IF NOT EXISTS public.exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category exam_category NOT NULL,
    full_name TEXT,
    description TEXT,
    icon_url TEXT,
    banner_url TEXT,
    conducting_body TEXT,
    featured BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    official_website TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (exam_id, slug)
);

CREATE TABLE IF NOT EXISTS public.topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    total_questions INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (subject_id, slug)
);

CREATE TABLE IF NOT EXISTS public.questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE RESTRICT,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
    statement TEXT NOT NULL,
    statement_md TEXT,
    explanation TEXT,
    explanation_md TEXT,
    marks NUMERIC NOT NULL DEFAULT 1,
    negative_marks NUMERIC NOT NULL DEFAULT 0,
    difficulty difficulty_level NOT NULL DEFAULT 'medium',
    status question_status NOT NULL DEFAULT 'published',
    featured BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    image_url TEXT,
    image_alt_text TEXT,
    scraped_at TIMESTAMPTZ,
    scraper_source TEXT,
    source_url TEXT,
    source_document_title TEXT,
    source_page_number INTEGER,
    tags TEXT[] NOT NULL DEFAULT '{}',
    average_time_seconds INTEGER,
    time_limit_seconds INTEGER,
    correct_attempts INTEGER NOT NULL DEFAULT 0,
    total_attempts INTEGER NOT NULL DEFAULT 0,
    generated_by_ai BOOLEAN NOT NULL DEFAULT false,
    ai_status ai_status,
    ai_model TEXT,
    ai_prompt TEXT,
    ai_confidence_score NUMERIC,
    created_by UUID,
    updated_by UUID,
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.question_choices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    choice_text TEXT NOT NULL,
    choice_text_md TEXT,
    explanation TEXT,
    image_url TEXT,
    image_alt_text TEXT,
    is_correct BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_exams_category ON public.exams(category);
CREATE INDEX IF NOT EXISTS idx_exams_is_active ON public.exams(is_active);
CREATE INDEX IF NOT EXISTS idx_subjects_exam ON public.subjects(exam_id);
CREATE INDEX IF NOT EXISTS idx_subjects_active ON public.subjects(is_active);
CREATE INDEX IF NOT EXISTS idx_topics_subject ON public.topics(subject_id);
CREATE INDEX IF NOT EXISTS idx_topics_active ON public.topics(is_active);
CREATE INDEX IF NOT EXISTS idx_questions_exam ON public.questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_questions_subject ON public.questions(subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON public.questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON public.questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_questions_status ON public.questions(status);
CREATE INDEX IF NOT EXISTS idx_questions_created_at ON public.questions(created_at);
CREATE INDEX IF NOT EXISTS idx_choices_question ON public.question_choices(question_id);
CREATE INDEX IF NOT EXISTS idx_choices_correct ON public.question_choices(question_id, is_correct);

-- Enable Row Level Security
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_choices ENABLE ROW LEVEL SECURITY;

-- Create public read policies (allow anonymous access)
CREATE POLICY IF NOT EXISTS "public read exams" ON public.exams FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "public read subjects" ON public.subjects FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "public read topics" ON public.topics FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "public read questions" ON public.questions FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "public read choices" ON public.question_choices FOR SELECT USING (true);

-- Allow anon inserts for migration (you can remove these later)
CREATE POLICY IF NOT EXISTS "anon insert exams" ON public.exams FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "anon insert subjects" ON public.subjects FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "anon insert topics" ON public.topics FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "anon insert questions" ON public.questions FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "anon insert choices" ON public.question_choices FOR INSERT WITH CHECK (true);
"""
    
    print(schema_sql)
    print("-"*80)
    print("\n4. Click 'RUN' to execute the SQL")
    print("5. After successful execution, come back and press Enter")
    
    input("\nPress Enter after you've executed the SQL in Supabase dashboard...")
    return True

if __name__ == "__main__":
    print("🔄 StudentsMCQ Database Setup")
    print("="*50)
    
    show_manual_setup()
    
    # Test if tables were created
    print("\n🔍 Testing table creation...")
    
    load_dotenv()
    SUPABASE_URL = os.getenv('SUPABASE_URL')
    SUPABASE_KEY = os.getenv('SUPABASE_KEY')
    
    headers = {
        'apikey': SUPABASE_KEY,
        'Authorization': f'Bearer {SUPABASE_KEY}',
        'Content-Type': 'application/json'
    }
    
    tables = ['exams', 'subjects', 'topics', 'questions', 'question_choices']
    all_good = True
    
    for table in tables:
        try:
            response = requests.get(f"{SUPABASE_URL}/rest/v1/{table}?limit=1", headers=headers)
            if response.status_code == 200:
                print(f"✅ Table '{table}' exists and accessible")
            else:
                print(f"❌ Table '{table}' not accessible: {response.status_code}")
                all_good = False
        except Exception as e:
            print(f"❌ Error checking table '{table}': {e}")
            all_good = False
    
    if all_good:
        print("\n🎉 All tables created successfully!")
        print("You can now run your migration script:")
        print("python scraper/migrate_to_website_schema.py --csv scrapped_data/csv/mock_exam_50_questions.csv --limit 10")
    else:
        print("\n❌ Some tables are missing. Please check the SQL execution in Supabase dashboard.")
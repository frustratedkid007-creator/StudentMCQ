-- StudentsMCQ Database Schema - Fixed for Supabase
-- Execute this in Supabase SQL Editor

-- Create enums (without IF NOT EXISTS)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'exam_category') THEN
        CREATE TYPE exam_category AS ENUM ('ssc','banking','upsc','railway','state','engineering','other');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'difficulty_level') THEN
        CREATE TYPE difficulty_level AS ENUM ('easy','medium','hard');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'question_status') THEN
        CREATE TYPE question_status AS ENUM ('draft','reviewed','published','rejected','archived');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ai_status') THEN
        CREATE TYPE ai_status AS ENUM ('draft','reviewed','published','rejected');
    END IF;
END $$;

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

-- Drop existing questions table if it has wrong schema
DROP TABLE IF EXISTS public.questions CASCADE;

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
CREATE POLICY "public_read_exams" ON public.exams FOR SELECT USING (true);
CREATE POLICY "public_read_subjects" ON public.subjects FOR SELECT USING (true);
CREATE POLICY "public_read_topics" ON public.topics FOR SELECT USING (true);
CREATE POLICY "public_read_questions" ON public.questions FOR SELECT USING (true);
CREATE POLICY "public_read_choices" ON public.question_choices FOR SELECT USING (true);

-- Allow anon inserts for migration (you can remove these later)
CREATE POLICY "anon_insert_exams" ON public.exams FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_insert_subjects" ON public.subjects FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_insert_topics" ON public.topics FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_insert_questions" ON public.questions FOR INSERT WITH CHECK (true);
CREATE POLICY "anon_insert_choices" ON public.question_choices FOR INSERT WITH CHECK (true);
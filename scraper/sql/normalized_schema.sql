-- Normalized schema for StudentsMCQ website data
-- Run this in Supabase SQL Editor (SQL tab) on your project

-- Extensions (optional if already enabled)
-- create extension if not exists pgcrypto;

-- Enums
create type if not exists exam_category as enum ('ssc','banking','upsc','railway','state','engineering','other');
create type if not exists difficulty_level as enum ('easy','medium','hard');
create type if not exists question_status as enum ('draft','reviewed','published','rejected','archived');
create type if not exists ai_status as enum ('draft','reviewed','published','rejected');

-- Tables
create table if not exists public.exams (
  id uuid primary key,
  name text not null,
  slug text not null unique,
  category exam_category not null,
  full_name text,
  description text,
  icon_url text,
  banner_url text,
  conducting_body text,
  featured boolean not null default false,
  is_active boolean not null default true,
  display_order int not null default 0,
  total_questions int not null default 0,
  official_website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_exams_category on public.exams(category);
create index if not exists idx_exams_is_active on public.exams(is_active);

create table if not exists public.subjects (
  id uuid primary key,
  exam_id uuid not null references public.exams(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  icon_url text,
  is_active boolean not null default true,
  display_order int not null default 0,
  total_questions int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (exam_id, slug)
);

create index if not exists idx_subjects_exam on public.subjects(exam_id);
create index if not exists idx_subjects_active on public.subjects(is_active);

create table if not exists public.topics (
  id uuid primary key,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  is_active boolean not null default true,
  display_order int not null default 0,
  total_questions int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (subject_id, slug)
);

create index if not exists idx_topics_subject on public.topics(subject_id);
create index if not exists idx_topics_active on public.topics(is_active);

create table if not exists public.questions (
  id uuid primary key,
  exam_id uuid not null references public.exams(id) on delete restrict,
  subject_id uuid references public.subjects(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  statement text not null,
  statement_md text,
  explanation text,
  explanation_md text,
  marks numeric not null default 1,
  negative_marks numeric not null default 0,
  difficulty difficulty_level not null default 'medium',
  status question_status not null default 'published',
  featured boolean not null default false,
  is_active boolean not null default true,
  is_archived boolean not null default false,
  image_url text,
  image_alt_text text,
  scraped_at timestamptz,
  scraper_source text,
  source_url text,
  source_document_title text,
  source_page_number int,
  tags text[] not null default '{}',
  average_time_seconds int,
  time_limit_seconds int,
  correct_attempts int not null default 0,
  total_attempts int not null default 0,
  generated_by_ai boolean not null default false,
  ai_status ai_status,
  ai_model text,
  ai_prompt text,
  ai_confidence_score numeric,
  created_by uuid,
  updated_by uuid,
  reviewed_at timestamptz,
  reviewed_by uuid,
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_questions_exam on public.questions(exam_id);
create index if not exists idx_questions_subject on public.questions(subject_id);
create index if not exists idx_questions_topic on public.questions(topic_id);
create index if not exists idx_questions_difficulty on public.questions(difficulty);
create index if not exists idx_questions_status on public.questions(status);
create index if not exists idx_questions_created_at on public.questions(created_at);

create table if not exists public.question_choices (
  id uuid primary key,
  question_id uuid not null references public.questions(id) on delete cascade,
  choice_text text not null,
  choice_text_md text,
  explanation text,
  image_url text,
  image_alt_text text,
  is_correct boolean not null default false,
  display_order int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_choices_question on public.question_choices(question_id);
create index if not exists idx_choices_correct on public.question_choices(question_id, is_correct);

-- RLS
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.question_choices enable row level security;

-- Public read policies
create policy if not exists "public read exams" on public.exams for select using (true);
create policy if not exists "public read subjects" on public.subjects for select using (true);
create policy if not exists "public read topics" on public.topics for select using (true);
create policy if not exists "public read questions" on public.questions for select using (true);
create policy if not exists "public read choices" on public.question_choices for select using (true);

-- (Optional) write policies can be omitted; use Service Role key for imports.

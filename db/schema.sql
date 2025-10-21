-- StudentsMCQ Database Schema
-- Enterprise-level PostgreSQL schema with RLS policies
-- Compatible with Supabase

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- CREATE EXTENSION IF NOT EXISTS "vector"; -- Uncomment for semantic search features

-- Custom ENUMS
CREATE TYPE user_role AS ENUM ('student', 'admin', 'moderator');
CREATE TYPE question_status AS ENUM ('draft', 'reviewed', 'published', 'rejected', 'archived');
CREATE TYPE ai_status AS ENUM ('draft', 'reviewed', 'published', 'rejected');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE attempt_status AS ENUM ('in_progress', 'completed', 'abandoned', 'timeout');
CREATE TYPE exam_category AS ENUM ('ssc', 'banking', 'upsc', 'railway', 'state', 'engineering', 'other');

-- ============================================================================
-- USER MANAGEMENT & PROFILES
-- ============================================================================

-- User profiles table (extends Supabase auth.users)
CREATE TABLE user_profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'student',
    phone_number TEXT,
    date_of_birth DATE,
    preferred_language TEXT DEFAULT 'en',
    timezone TEXT DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT true,
    email_verified BOOLEAN NOT NULL DEFAULT false,
    phone_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- User preferences and settings
CREATE TABLE user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
    theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
    reduced_motion BOOLEAN DEFAULT false,
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    study_reminders BOOLEAN DEFAULT true,
    performance_insights BOOLEAN DEFAULT true,
    leaderboard_visible BOOLEAN DEFAULT true,
    preferred_difficulty difficulty_level DEFAULT 'medium',
    daily_goal INTEGER DEFAULT 10 CHECK (daily_goal > 0 AND daily_goal <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(user_id)
);

-- ============================================================================
-- EXAM TAXONOMY STRUCTURE
-- ============================================================================

-- Exams (top-level categorization)
CREATE TABLE exams (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    category exam_category NOT NULL,
    full_name TEXT, -- e.g., "Staff Selection Commission Combined Graduate Level"
    conducting_body TEXT, -- e.g., "Staff Selection Commission"
    official_website TEXT,
    exam_pattern_info JSONB, -- Store exam pattern details
    eligibility_criteria JSONB, -- Store eligibility information
    is_active BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT false,
    icon_url TEXT,
    banner_url TEXT,
    total_questions INTEGER DEFAULT 0, -- Cached count
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Subjects within exams
CREATE TABLE subjects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    icon_url TEXT,
    total_questions INTEGER DEFAULT 0, -- Cached count
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(exam_id, slug)
);

-- Topics within subjects  
CREATE TABLE topics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    total_questions INTEGER DEFAULT 0, -- Cached count
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(subject_id, slug)
);

-- ============================================================================
-- QUESTION MANAGEMENT
-- ============================================================================

-- Main questions table
CREATE TABLE questions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE NOT NULL,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    
    -- Question content
    statement TEXT NOT NULL,
    statement_md TEXT, -- Markdown version for rich formatting
    explanation TEXT,
    explanation_md TEXT,
    image_url TEXT,
    image_alt_text TEXT,
    
    -- Question metadata
    marks DECIMAL(5,2) DEFAULT 1.00 NOT NULL,
    negative_marks DECIMAL(5,2) DEFAULT 0.00 NOT NULL,
    difficulty difficulty_level DEFAULT 'medium' NOT NULL,
    time_limit_seconds INTEGER, -- Individual question time limit
    tags TEXT[] DEFAULT '{}',
    
    -- Question status and workflow
    status question_status DEFAULT 'draft' NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    featured BOOLEAN DEFAULT false,
    
    -- AI and scraping metadata
    generated_by_ai BOOLEAN DEFAULT false,
    ai_model TEXT,
    ai_prompt TEXT,
    ai_status ai_status,
    ai_confidence_score DECIMAL(3,2) CHECK (ai_confidence_score >= 0 AND ai_confidence_score <= 1),
    
    -- Scraping metadata
    scraper_source TEXT,
    source_url TEXT,
    source_page_number INTEGER,
    source_document_title TEXT,
    scraped_at TIMESTAMP WITH TIME ZONE,
    
    -- Versioning and audit
    version INTEGER DEFAULT 1 NOT NULL,
    is_archived BOOLEAN DEFAULT false,
    archived_reason TEXT,
    
    -- User tracking
    created_by UUID REFERENCES user_profiles(id),
    updated_by UUID REFERENCES user_profiles(id),
    reviewed_by UUID REFERENCES user_profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    -- Statistics (cached for performance)
    total_attempts INTEGER DEFAULT 0,
    correct_attempts INTEGER DEFAULT 0,
    average_time_seconds DECIMAL(8,2),
    difficulty_score DECIMAL(3,2), -- Calculated based on performance
    
    -- Optional: Semantic search vector
    -- embedding VECTOR(1536), -- Uncomment if using pgvector
    
    -- Constraints
    CHECK (correct_attempts <= total_attempts),
    CHECK (marks > 0),
    CHECK (negative_marks >= 0)
);

-- Question choices/options
CREATE TABLE question_choices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
    choice_text TEXT NOT NULL,
    choice_text_md TEXT, -- Markdown version
    is_correct BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL,
    explanation TEXT, -- Explanation for why this choice is correct/incorrect
    image_url TEXT,
    image_alt_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    UNIQUE(question_id, display_order)
);

-- Question revision history
CREATE TABLE question_revisions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
    revision_number INTEGER NOT NULL,
    changes_summary TEXT,
    previous_data JSONB, -- Store previous version data
    revised_by UUID REFERENCES user_profiles(id),
    revised_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    UNIQUE(question_id, revision_number)
);

-- ============================================================================
-- TEST ATTEMPTS & PERFORMANCE TRACKING
-- ============================================================================

-- Test/Exam attempts
CREATE TABLE attempts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE NOT NULL,
    subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    
    -- Attempt configuration
    attempt_name TEXT, -- User-defined name for the attempt
    total_questions INTEGER NOT NULL,
    time_limit_seconds INTEGER,
    is_practice_mode BOOLEAN DEFAULT false,
    allow_review BOOLEAN DEFAULT true,
    show_answers BOOLEAN DEFAULT false, -- Show answers during attempt
    randomize_questions BOOLEAN DEFAULT false,
    randomize_choices BOOLEAN DEFAULT false,
    
    -- Attempt timing
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE,
    auto_submitted_at TIMESTAMP WITH TIME ZONE, -- If auto-submitted due to timeout
    finished_at TIMESTAMP WITH TIME ZONE,
    
    -- Results
    status attempt_status DEFAULT 'in_progress' NOT NULL,
    total_score DECIMAL(8,2) DEFAULT 0,
    max_possible_score DECIMAL(8,2) NOT NULL,
    percentage DECIMAL(5,2),
    correct_answers INTEGER DEFAULT 0,
    incorrect_answers INTEGER DEFAULT 0,
    unanswered_questions INTEGER DEFAULT 0,
    flagged_questions INTEGER DEFAULT 0,
    
    -- Performance metrics
    total_time_seconds INTEGER,
    average_time_per_question DECIMAL(8,2),
    rank_position INTEGER, -- Rank among all attempts for this exam
    percentile DECIMAL(5,2), -- Percentile score
    
    -- Metadata
    device_info JSONB, -- Browser, OS, device type
    ip_address INET,
    session_data JSONB, -- Any session-specific data
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    -- Constraints
    CHECK (total_questions > 0),
    CHECK (correct_answers + incorrect_answers + unanswered_questions = total_questions),
    CHECK (percentage >= 0 AND percentage <= 100),
    CHECK (total_score >= 0 AND total_score <= max_possible_score)
);

-- Individual question answers within attempts
CREATE TABLE attempt_answers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    attempt_id UUID REFERENCES attempts(id) ON DELETE CASCADE NOT NULL,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
    selected_choice_id UUID REFERENCES question_choices(id) ON DELETE SET NULL,
    
    -- Answer metadata
    is_correct BOOLEAN,
    is_flagged BOOLEAN DEFAULT false,
    is_answered BOOLEAN DEFAULT false,
    marks_awarded DECIMAL(5,2) DEFAULT 0,
    negative_marks_deducted DECIMAL(5,2) DEFAULT 0,
    
    -- Timing information
    time_spent_seconds INTEGER DEFAULT 0,
    first_viewed_at TIMESTAMP WITH TIME ZONE,
    last_modified_at TIMESTAMP WITH TIME ZONE,
    answered_at TIMESTAMP WITH TIME ZONE,
    
    -- Answer sequence tracking
    visit_count INTEGER DEFAULT 1, -- How many times user visited this question
    choice_change_count INTEGER DEFAULT 0, -- How many times user changed answer
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    UNIQUE(attempt_id, question_id)
);

-- ============================================================================
-- ANALYTICS & GAMIFICATION
-- ============================================================================

-- User performance analytics
CREATE TABLE user_analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
    exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
    
    -- Performance metrics
    total_attempts INTEGER DEFAULT 0,
    total_questions_attempted INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    average_score DECIMAL(5,2),
    best_score DECIMAL(5,2),
    improvement_rate DECIMAL(5,2), -- Percentage improvement over time
    
    -- Time-based metrics
    total_time_spent_seconds INTEGER DEFAULT 0,
    average_time_per_question DECIMAL(8,2),
    fastest_correct_answer_seconds DECIMAL(8,2),
    
    -- Streak information
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date DATE,
    
    -- Difficulty analysis
    easy_questions_accuracy DECIMAL(5,2),
    medium_questions_accuracy DECIMAL(5,2),
    hard_questions_accuracy DECIMAL(5,2),
    
    -- Learning insights
    strong_topics TEXT[], -- Topics where user performs well
    weak_topics TEXT[], -- Topics needing improvement
    recommended_topics TEXT[], -- AI-suggested topics to study
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    
    UNIQUE(user_id, exam_id, subject_id, topic_id)
);

-- Achievement system
CREATE TABLE achievements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    icon_url TEXT,
    badge_color TEXT DEFAULT '#3182CE',
    category TEXT NOT NULL, -- 'performance', 'streak', 'participation', 'milestone'
    
    -- Achievement criteria
    criteria JSONB NOT NULL, -- JSON defining the achievement criteria
    points INTEGER DEFAULT 0, -- Points awarded for this achievement
    rarity TEXT DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- User achievements (earned badges)
CREATE TABLE user_achievements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
    achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE NOT NULL,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    progress_data JSONB, -- Store progress towards achievement
    
    UNIQUE(user_id, achievement_id)
);

-- Daily study streaks
CREATE TABLE study_streaks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
    streak_date DATE NOT NULL,
    questions_attempted INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    exams_practiced TEXT[], -- Array of exam IDs practiced
    
    UNIQUE(user_id, streak_date)
);

-- ============================================================================
-- CONTENT MANAGEMENT & ADMIN
-- ============================================================================

-- Content review queue
CREATE TABLE content_reviews (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
    reviewer_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    review_status TEXT DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected', 'needs_revision')),
    
    -- Review details
    quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
    review_notes TEXT,
    suggested_changes JSONB,
    
    -- Review metadata
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_time_seconds INTEGER,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Bulk operations tracking
CREATE TABLE bulk_operations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    operation_type TEXT NOT NULL, -- 'import', 'export', 'update', 'delete'
    initiated_by UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    
    -- Operation details
    total_items INTEGER NOT NULL,
    processed_items INTEGER DEFAULT 0,
    successful_items INTEGER DEFAULT 0,
    failed_items INTEGER DEFAULT 0,
    
    -- Status and results
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
    error_log JSONB, -- Store errors encountered
    result_summary JSONB,
    
    -- File information (for import/export)
    source_file_url TEXT,
    result_file_url TEXT,
    
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    estimated_completion_at TIMESTAMP WITH TIME ZONE
);

-- ============================================================================
-- SYSTEM TABLES
-- ============================================================================

-- Application settings
CREATE TABLE app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'general',
    is_public BOOLEAN DEFAULT false, -- Whether setting is visible to users
    updated_by UUID REFERENCES user_profiles(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- API rate limiting
CREATE TABLE rate_limits (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    identifier TEXT NOT NULL, -- IP address, user ID, or API key
    endpoint TEXT NOT NULL,
    requests_count INTEGER DEFAULT 1,
    window_start TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    window_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    UNIQUE(identifier, endpoint, window_start)
);

-- Audit log for all important operations
CREATE TABLE audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', etc.
    resource_type TEXT NOT NULL, -- 'question', 'user', 'attempt', etc.
    resource_id UUID,
    
    -- Change details
    old_values JSONB,
    new_values JSONB,
    changes_summary TEXT,
    
    -- Request metadata
    ip_address INET,
    user_agent TEXT,
    request_id UUID,
    
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- User profiles indexes
CREATE INDEX idx_user_profiles_role ON user_profiles(role);
CREATE INDEX idx_user_profiles_email ON user_profiles(email);
CREATE INDEX idx_user_profiles_active ON user_profiles(is_active);

-- Questions indexes
CREATE INDEX idx_questions_exam_id ON questions(exam_id);
CREATE INDEX idx_questions_subject_id ON questions(subject_id);
CREATE INDEX idx_questions_topic_id ON questions(topic_id);
CREATE INDEX idx_questions_status ON questions(status);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_active ON questions(is_active);
CREATE INDEX idx_questions_created_at ON questions(created_at);
CREATE INDEX idx_questions_tags ON questions USING GIN(tags);
CREATE INDEX idx_questions_ai_generated ON questions(generated_by_ai);
CREATE INDEX idx_questions_composite ON questions(exam_id, status, is_active);

-- Question choices indexes
CREATE INDEX idx_question_choices_question_id ON question_choices(question_id);
CREATE INDEX idx_question_choices_correct ON question_choices(is_correct);

-- Attempts indexes
CREATE INDEX idx_attempts_user_id ON attempts(user_id);
CREATE INDEX idx_attempts_exam_id ON attempts(exam_id);
CREATE INDEX idx_attempts_status ON attempts(status);
CREATE INDEX idx_attempts_started_at ON attempts(started_at);
CREATE INDEX idx_attempts_composite ON attempts(user_id, exam_id, status);

-- Attempt answers indexes
CREATE INDEX idx_attempt_answers_attempt_id ON attempt_answers(attempt_id);
CREATE INDEX idx_attempt_answers_question_id ON attempt_answers(question_id);
CREATE INDEX idx_attempt_answers_correct ON attempt_answers(is_correct);

-- Analytics indexes
CREATE INDEX idx_user_analytics_user_id ON user_analytics(user_id);
CREATE INDEX idx_user_analytics_exam_id ON user_analytics(exam_id);
CREATE INDEX idx_user_analytics_updated_at ON user_analytics(updated_at);

-- Achievement indexes
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_earned_at ON user_achievements(earned_at);

-- Audit log indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_choices ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE bulk_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can manage all profiles" ON user_profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- User preferences policies
CREATE POLICY "Users can manage their own preferences" ON user_preferences
    FOR ALL USING (user_id = auth.uid());

-- Public read policies for exam structure (students need to see available exams)
CREATE POLICY "Anyone can view active exams" ON exams
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view active subjects" ON subjects
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view active topics" ON topics
    FOR SELECT USING (is_active = true);

-- Admins can manage exam structure
CREATE POLICY "Admins can manage exams" ON exams
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can manage subjects" ON subjects
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can manage topics" ON topics
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Questions policies
CREATE POLICY "Students can view published questions" ON questions
    FOR SELECT USING (status = 'published' AND is_active = true);

CREATE POLICY "Admins can view all questions" ON questions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can manage questions" ON questions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Question choices policies
CREATE POLICY "Students can view choices for published questions" ON question_choices
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM questions 
            WHERE id = question_id AND status = 'published' AND is_active = true
        )
    );

CREATE POLICY "Admins can manage choices" ON question_choices
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Attempts policies  
CREATE POLICY "Users can view their own attempts" ON attempts
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own attempts" ON attempts
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own in-progress attempts" ON attempts
    FOR UPDATE USING (user_id = auth.uid() AND status = 'in_progress');

CREATE POLICY "Admins can view all attempts" ON attempts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Attempt answers policies
CREATE POLICY "Users can manage their own attempt answers" ON attempt_answers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM attempts 
            WHERE id = attempt_id AND user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all attempt answers" ON attempt_answers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Analytics policies
CREATE POLICY "Users can view their own analytics" ON user_analytics
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can update user analytics" ON user_analytics
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Admins can view all analytics" ON user_analytics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Achievements policies
CREATE POLICY "Anyone can view achievements" ON achievements
    FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view their own earned achievements" ON user_achievements
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can award achievements" ON user_achievements
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Study streaks policies
CREATE POLICY "Users can manage their own streaks" ON study_streaks
    FOR ALL USING (user_id = auth.uid());

-- Admin-only policies
CREATE POLICY "Admins can manage content reviews" ON content_reviews
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can manage bulk operations" ON bulk_operations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Admins can view audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
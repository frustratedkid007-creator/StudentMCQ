-- Seed Data for StudentsMCQ Platform
-- Initial data for SSC and Banking exams

-- ============================================================================
-- APPLICATION SETTINGS
-- ============================================================================

INSERT INTO app_settings (key, value, description, category, is_public) VALUES
('app_name', '"StudentsMCQ"', 'Application name', 'branding', true),
('app_version', '"1.0.0"', 'Current application version', 'system', true),
('maintenance_mode', 'false', 'Enable/disable maintenance mode', 'system', false),
('max_attempts_per_day', '10', 'Maximum attempts per user per day', 'limits', false),
('default_exam_time_limit', '7200', 'Default time limit in seconds (2 hours)', 'exam', false),
('achievements_enabled', 'true', 'Enable gamification features', 'features', true),
('social_login_enabled', 'true', 'Enable social media login', 'auth', true),
('email_verification_required', 'true', 'Require email verification for new users', 'auth', false);

-- ============================================================================
-- ACHIEVEMENTS SYSTEM
-- ============================================================================

INSERT INTO achievements (name, title, description, icon_url, badge_color, category, criteria, points, rarity) VALUES
-- Performance achievements
('first_100_percent', 'Perfect Score', 'Score 100% in any test', 'https://cdn-icons-png.flaticon.com/512/1055/1055006.png', '#FFD700', 'performance', '{"type": "score", "operator": "equals", "value": 100}', 100, 'rare'),
('consistent_performer', 'Consistent Performer', 'Score above 80% in 5 consecutive tests', 'https://cdn-icons-png.flaticon.com/512/2344/2344304.png', '#32CD32', 'performance', '{"type": "consecutive_scores", "operator": "gte", "value": 80, "count": 5}', 150, 'epic'),
('speed_demon', 'Speed Demon', 'Complete a test in less than 30% of allocated time', 'https://cdn-icons-png.flaticon.com/512/3062/3062634.png', '#FF6347', 'performance', '{"type": "time_percentage", "operator": "lt", "value": 30}', 75, 'rare'),

-- Streak achievements
('week_warrior', 'Week Warrior', 'Study for 7 consecutive days', 'https://cdn-icons-png.flaticon.com/512/2972/2972531.png', '#4169E1', 'streak', '{"type": "daily_streak", "operator": "gte", "value": 7}', 50, 'common'),
('month_master', 'Month Master', 'Study for 30 consecutive days', 'https://cdn-icons-png.flaticon.com/512/2343/2343806.png', '#8A2BE2', 'streak', '{"type": "daily_streak", "operator": "gte", "value": 30}', 200, 'legendary'),

-- Participation achievements
('first_attempt', 'Getting Started', 'Complete your first test attempt', 'https://cdn-icons-png.flaticon.com/512/1055/1055183.png', '#3182CE', 'participation', '{"type": "attempt_count", "operator": "gte", "value": 1}', 10, 'common'),
('century_club', 'Century Club', 'Complete 100 test attempts', 'https://cdn-icons-png.flaticon.com/512/2344/2344241.png', '#DC143C', 'participation', '{"type": "attempt_count", "operator": "gte", "value": 100}', 300, 'legendary'),
('question_master', 'Question Master', 'Answer 1000 questions correctly', 'https://cdn-icons-png.flaticon.com/512/3062/3062777.png', '#228B22', 'participation', '{"type": "correct_answers", "operator": "gte", "value": 1000}', 250, 'epic'),

-- Milestone achievements
('knowledge_seeker', 'Knowledge Seeker', 'Attempt questions from 3 different exam categories', 'https://cdn-icons-png.flaticon.com/512/2344/2344299.png', '#FF8C00', 'milestone', '{"type": "exam_categories", "operator": "gte", "value": 3}', 80, 'rare'),
('subject_expert', 'Subject Expert', 'Achieve 90% average in any subject', 'https://cdn-icons-png.flaticon.com/512/3062/3062641.png', '#800080', 'milestone', '{"type": "subject_average", "operator": "gte", "value": 90}', 120, 'epic');

-- ============================================================================
-- EXAMS STRUCTURE
-- ============================================================================

-- SSC Exams
INSERT INTO exams (id, name, slug, description, category, full_name, conducting_body, official_website, exam_pattern_info, eligibility_criteria, featured, display_order) VALUES
(
    uuid_generate_v4(),
    'SSC CGL',
    'ssc-cgl',
    'Staff Selection Commission Combined Graduate Level Examination - Tier I, II, III & IV',
    'ssc',
    'Staff Selection Commission Combined Graduate Level Examination',
    'Staff Selection Commission',
    'https://ssc.nic.in/',
    '{
        "total_questions": 100,
        "time_limit_minutes": 60,
        "sections": [
            {"name": "General Intelligence and Reasoning", "questions": 25, "marks": 50},
            {"name": "General Awareness", "questions": 25, "marks": 50},
            {"name": "Quantitative Aptitude", "questions": 25, "marks": 50},
            {"name": "English Comprehension", "questions": 25, "marks": 50}
        ],
        "negative_marking": 0.5,
        "passing_marks": "Based on cutoff"
    }',
    '{
        "age_limit": {"min": 18, "max": 32},
        "educational_qualification": "Bachelor''s degree from a recognized university",
        "citizenship": "Indian citizen",
        "physical_standards": "As per specific posts"
    }',
    true,
    1
),
(
    uuid_generate_v4(),
    'SSC CHSL',
    'ssc-chsl',
    'Staff Selection Commission Combined Higher Secondary Level Examination',
    'ssc',
    'Staff Selection Commission Combined Higher Secondary Level Examination',
    'Staff Selection Commission',
    'https://ssc.nic.in/',
    '{
        "total_questions": 100,
        "time_limit_minutes": 60,
        "sections": [
            {"name": "General Intelligence", "questions": 25, "marks": 50},
            {"name": "General Awareness", "questions": 25, "marks": 50},
            {"name": "Quantitative Aptitude", "questions": 25, "marks": 50},
            {"name": "English Language", "questions": 25, "marks": 50}
        ],
        "negative_marking": 0.5,
        "passing_marks": "Based on cutoff"
    }',
    '{
        "age_limit": {"min": 18, "max": 27},
        "educational_qualification": "10+2 or equivalent from a recognized board",
        "citizenship": "Indian citizen"
    }',
    true,
    2
);

-- Banking Exams  
INSERT INTO exams (id, name, slug, description, category, full_name, conducting_body, official_website, exam_pattern_info, eligibility_criteria, featured, display_order) VALUES
(
    uuid_generate_v4(),
    'IBPS PO',
    'ibps-po',
    'Institute of Banking Personnel Selection Probationary Officer Examination',
    'banking',
    'Institute of Banking Personnel Selection Probationary Officer',
    'Institute of Banking Personnel Selection',
    'https://www.ibps.in/',
    '{
        "phases": 2,
        "preliminary": {
            "total_questions": 100,
            "time_limit_minutes": 60,
            "sections": [
                {"name": "English Language", "questions": 30, "time": 20},
                {"name": "Quantitative Aptitude", "questions": 35, "time": 20},
                {"name": "Reasoning Ability", "questions": 35, "time": 20}
            ]
        },
        "mains": {
            "total_questions": 155,
            "time_limit_minutes": 180,
            "sections": [
                {"name": "Reasoning & Computer Aptitude", "questions": 45, "marks": 60, "time": 60},
                {"name": "General/Economy/Banking Awareness", "questions": 40, "marks": 40, "time": 35},
                {"name": "English Language", "questions": 35, "marks": 40, "time": 40},
                {"name": "Data Analysis & Interpretation", "questions": 35, "marks": 60, "time": 45}
            ]
        },
        "negative_marking": 0.25
    }',
    '{
        "age_limit": {"min": 20, "max": 30},
        "educational_qualification": "Bachelor''s degree from a recognized university",
        "citizenship": "Indian citizen"
    }',
    true,
    3
),
(
    uuid_generate_v4(),
    'SBI PO',
    'sbi-po',
    'State Bank of India Probationary Officer Examination',
    'banking',
    'State Bank of India Probationary Officer',
    'State Bank of India',
    'https://sbi.co.in/',
    '{
        "phases": 3,
        "preliminary": {
            "total_questions": 100,
            "time_limit_minutes": 60,
            "sections": [
                {"name": "English Language", "questions": 30, "time": 20},
                {"name": "Quantitative Aptitude", "questions": 35, "time": 20},
                {"name": "Reasoning Ability", "questions": 35, "time": 20}
            ]
        },
        "mains": {
            "total_questions": 155,
            "time_limit_minutes": 180,
            "sections": [
                {"name": "Reasoning & Computer Aptitude", "questions": 45, "marks": 60},
                {"name": "General/Economy/Banking Awareness", "questions": 40, "marks": 40},
                {"name": "English Language", "questions": 35, "marks": 40},
                {"name": "Data Analysis & Interpretation", "questions": 35, "marks": 60}
            ]
        },
        "interview": {"marks": 275},
        "negative_marking": 0.25
    }',
    '{
        "age_limit": {"min": 21, "max": 30},
        "educational_qualification": "Bachelor''s degree from a recognized university with minimum 55% marks",
        "citizenship": "Indian citizen"
    }',
    true,
    4
);

-- ============================================================================
-- SUBJECTS FOR SSC CGL
-- ============================================================================

INSERT INTO subjects (exam_id, name, slug, description, display_order) VALUES
((SELECT id FROM exams WHERE slug = 'ssc-cgl'), 'General Intelligence and Reasoning', 'general-intelligence-reasoning', 'Logical reasoning, analytical ability, and problem-solving skills', 1),
((SELECT id FROM exams WHERE slug = 'ssc-cgl'), 'General Awareness', 'general-awareness', 'Current affairs, history, geography, economics, and general knowledge', 2),
((SELECT id FROM exams WHERE slug = 'ssc-cgl'), 'Quantitative Aptitude', 'quantitative-aptitude', 'Mathematical ability and numerical problem solving', 3),
((SELECT id FROM exams WHERE slug = 'ssc-cgl'), 'English Comprehension', 'english-comprehension', 'Grammar, vocabulary, comprehension, and language skills', 4);

-- ============================================================================
-- SUBJECTS FOR IBPS PO
-- ============================================================================

INSERT INTO subjects (exam_id, name, slug, description, display_order) VALUES
((SELECT id FROM exams WHERE slug = 'ibps-po'), 'Reasoning Ability', 'reasoning-ability', 'Logical reasoning, puzzles, and analytical thinking', 1),
((SELECT id FROM exams WHERE slug = 'ibps-po'), 'Quantitative Aptitude', 'quantitative-aptitude-banking', 'Data interpretation, numerical ability, and mathematical skills', 2),
((SELECT id FROM exams WHERE slug = 'ibps-po'), 'English Language', 'english-language', 'Grammar, vocabulary, reading comprehension, and verbal ability', 3),
((SELECT id FROM exams WHERE slug = 'ibps-po'), 'General Awareness', 'general-awareness-banking', 'Banking awareness, current affairs, and general knowledge', 4),
((SELECT id FROM exams WHERE slug = 'ibps-po'), 'Computer Knowledge', 'computer-knowledge', 'Basic computer concepts, internet, and banking software', 5);

-- ============================================================================
-- TOPICS FOR SSC CGL - REASONING
-- ============================================================================

INSERT INTO topics (subject_id, name, slug, description, display_order) VALUES
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Analogies', 'analogies', 'Word and number analogies, relationship identification', 1),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Coding-Decoding', 'coding-decoding', 'Letter and number coding, pattern recognition', 2),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Blood Relations', 'blood-relations', 'Family relationships and kinship problems', 3),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Direction and Distance', 'direction-distance', 'Spatial reasoning and distance calculations', 4),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Logical Venn Diagrams', 'logical-venn-diagrams', 'Set relationships and logical reasoning', 5),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Number Series', 'number-series', 'Pattern recognition in number sequences', 6),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Syllogism', 'syllogism', 'Logical deduction and conclusion drawing', 7),
((SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'), 'Classification', 'classification', 'Grouping and categorization of items', 8);

-- ============================================================================
-- TOPICS FOR IBPS PO - REASONING
-- ============================================================================

INSERT INTO topics (subject_id, name, slug, description, display_order) VALUES
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Seating Arrangement', 'seating-arrangement', 'Linear, circular, and complex seating problems', 1),
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Puzzles', 'puzzles', 'Floor-based, box-based, and scheduling puzzles', 2),
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Inequality', 'inequality', 'Mathematical inequalities and logical conclusions', 3),
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Input-Output', 'input-output', 'Machine input-output and step-by-step processing', 4),
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Data Sufficiency', 'data-sufficiency', 'Determining adequacy of given information', 5),
((SELECT id FROM subjects WHERE slug = 'reasoning-ability'), 'Order and Ranking', 'order-ranking', 'Position-based logical reasoning', 6);

-- ============================================================================
-- SAMPLE QUESTIONS FOR SSC CGL - REASONING
-- ============================================================================

-- Analogies Questions
INSERT INTO questions (exam_id, subject_id, topic_id, statement, explanation, marks, difficulty, status, created_by) VALUES
(
    (SELECT id FROM exams WHERE slug = 'ssc-cgl'),
    (SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'),
    (SELECT id FROM topics WHERE slug = 'analogies'),
    'Book : Library :: Flower : ?',
    'Just as books are stored and organized in a library, flowers are cultivated and arranged in a garden. The relationship is that of an item to its typical location or container.',
    2.0,
    'easy',
    'published',
    NULL
),
(
    (SELECT id FROM exams WHERE slug = 'ssc-cgl'),
    (SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'),
    (SELECT id FROM topics WHERE slug = 'analogies'),
    'Doctor : Hospital :: Teacher : ?',
    'A doctor works in a hospital, similarly a teacher works in a school. The analogy represents the professional and their workplace.',
    2.0,
    'easy',
    'published',
    NULL
);

-- Blood Relations Questions
INSERT INTO questions (exam_id, subject_id, topic_id, statement, explanation, marks, difficulty, status, created_by) VALUES
(
    (SELECT id FROM exams WHERE slug = 'ssc-cgl'),
    (SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'),
    (SELECT id FROM topics WHERE slug = 'blood-relations'),
    'A is B''s sister. C is B''s mother. D is C''s father. E is D''s mother. How is A related to D?',
    'A is B''s sister, C is B''s mother (so C is also A''s mother). D is C''s father, making D the grandfather of both A and B. Therefore, A is D''s granddaughter.',
    2.0,
    'medium',
    'published',
    NULL
);

-- Coding-Decoding Questions
INSERT INTO questions (exam_id, subject_id, topic_id, statement, explanation, marks, difficulty, status, created_by) VALUES
(
    (SELECT id FROM exams WHERE slug = 'ssc-cgl'),
    (SELECT id FROM subjects WHERE slug = 'general-intelligence-reasoning'),
    (SELECT id FROM topics WHERE slug = 'coding-decoding'),
    'In a certain code language, ''COMPUTER'' is written as ''DPNQVUFS''. How will ''KEYBOARD'' be written in the same code?',
    'Each letter is replaced by the next letter in the alphabet: C→D, O→P, M→N, P→Q, U→V, T→U, E→F, R→S. Following the same pattern: K→L, E→F, Y→Z, B→C, O→P, A→R, R→S, D→E.',
    2.0,
    'medium',
    'published',
    NULL
);

-- ============================================================================
-- SAMPLE QUESTIONS FOR IBPS PO - REASONING
-- ============================================================================

-- Seating Arrangement Questions
INSERT INTO questions (exam_id, subject_id, topic_id, statement, explanation, marks, difficulty, status, created_by) VALUES
(
    (SELECT id FROM exams WHERE slug = 'ibps-po'),
    (SELECT id FROM subjects WHERE slug = 'reasoning-ability'),
    (SELECT id FROM topics WHERE slug = 'seating-arrangement'),
    'Seven people A, B, C, D, E, F, and G are sitting in a row facing north. C is sitting at one of the extreme ends. B is sitting second to the right of C. E is sitting third to the left of G. F is sitting between A and D. G is not sitting at any extreme end. Who is sitting at the left extreme end?',
    'From the given conditions: C is at extreme end, B is 2nd to right of C, so if C is at left end, B is 3rd from left. G is not at extreme, E is 3rd to left of G. F is between A and D. Working through the positions systematically gives us the arrangement.',
    1.0,
    'hard',
    'published',
    NULL
);

-- Puzzles Questions  
INSERT INTO questions (exam_id, subject_id, topic_id, statement, explanation, marks, difficulty, status, created_by) VALUES
(
    (SELECT id FROM exams WHERE slug = 'ibps-po'),
    (SELECT id FROM subjects WHERE slug = 'reasoning-ability'),
    (SELECT id FROM topics WHERE slug = 'puzzles'),
    'Five boxes P, Q, R, S, and T are kept one above the other. P is kept immediately above Q. R is kept at the topmost position. S is kept between R and P. Which box is kept at the bottom?',
    'Given: R is at top, S is between R and P, P is immediately above Q. So the order from top to bottom is: R, S, P, Q, T. Therefore, T is at the bottom.',
    1.0,
    'medium',
    'published',
    NULL
);

-- ============================================================================
-- QUESTION CHOICES
-- ============================================================================

-- Choices for "Book : Library :: Flower : ?" question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE 'Book : Library :: Flower : ?'), 'Vase', false, 1),
((SELECT id FROM questions WHERE statement LIKE 'Book : Library :: Flower : ?'), 'Garden', true, 2),
((SELECT id FROM questions WHERE statement LIKE 'Book : Library :: Flower : ?'), 'Plant', false, 3),
((SELECT id FROM questions WHERE statement LIKE 'Book : Library :: Flower : ?'), 'Water', false, 4);

-- Choices for "Doctor : Hospital :: Teacher : ?" question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE 'Doctor : Hospital :: Teacher : ?'), 'Student', false, 1),
((SELECT id FROM questions WHERE statement LIKE 'Doctor : Hospital :: Teacher : ?'), 'School', true, 2),
((SELECT id FROM questions WHERE statement LIKE 'Doctor : Hospital :: Teacher : ?'), 'Book', false, 3),
((SELECT id FROM questions WHERE statement LIKE 'Doctor : Hospital :: Teacher : ?'), 'Knowledge', false, 4);

-- Choices for Blood Relations question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE 'A is B''s sister. C is B''s mother%'), 'Daughter', false, 1),
((SELECT id FROM questions WHERE statement LIKE 'A is B''s sister. C is B''s mother%'), 'Granddaughter', true, 2),
((SELECT id FROM questions WHERE statement LIKE 'A is B''s sister. C is B''s mother%'), 'Niece', false, 3),
((SELECT id FROM questions WHERE statement LIKE 'A is B''s sister. C is B''s mother%'), 'Sister', false, 4);

-- Choices for Coding-Decoding question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE '%COMPUTER%DPNQVUFS%'), 'LFZCPBSE', true, 1),
((SELECT id FROM questions WHERE statement LIKE '%COMPUTER%DPNQVUFS%'), 'KFZCPASE', false, 2),
((SELECT id FROM questions WHERE statement LIKE '%COMPUTER%DPNQVUFS%'), 'LFYBPBSE', false, 3),
((SELECT id FROM questions WHERE statement LIKE '%COMPUTER%DPNQVUFS%'), 'MFZCPBSE', false, 4);

-- Choices for Seating Arrangement question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE 'Seven people A, B, C, D, E, F, and G%'), 'A', false, 1),
((SELECT id FROM questions WHERE statement LIKE 'Seven people A, B, C, D, E, F, and G%'), 'C', true, 2),
((SELECT id FROM questions WHERE statement LIKE 'Seven people A, B, C, D, E, F, and G%'), 'E', false, 3),
((SELECT id FROM questions WHERE statement LIKE 'Seven people A, B, C, D, E, F, and G%'), 'G', false, 4);

-- Choices for Puzzles question
INSERT INTO question_choices (question_id, choice_text, is_correct, display_order) VALUES
((SELECT id FROM questions WHERE statement LIKE 'Five boxes P, Q, R, S, and T%'), 'P', false, 1),
((SELECT id FROM questions WHERE statement LIKE 'Five boxes P, Q, R, S, and T%'), 'Q', false, 2),
((SELECT id FROM questions WHERE statement LIKE 'Five boxes P, Q, R, S, and T%'), 'S', false, 3),
((SELECT id FROM questions WHERE statement LIKE 'Five boxes P, Q, R, S, and T%'), 'T', true, 4);

-- ============================================================================
-- UPDATE QUESTION COUNTS (CACHED STATISTICS)
-- ============================================================================

-- Update exam question counts
UPDATE exams SET total_questions = (
    SELECT COUNT(*) FROM questions WHERE exam_id = exams.id AND status = 'published'
);

-- Update subject question counts
UPDATE subjects SET total_questions = (
    SELECT COUNT(*) FROM questions WHERE subject_id = subjects.id AND status = 'published'
);

-- Update topic question counts
UPDATE topics SET total_questions = (
    SELECT COUNT(*) FROM questions WHERE topic_id = topics.id AND status = 'published'
);

-- ============================================================================
-- SAMPLE ADMIN USER (FOR DEVELOPMENT)
-- ============================================================================

-- Note: This will be created through Supabase Auth in actual implementation
-- This is just for reference of what the user_profile should look like

/*
INSERT INTO user_profiles (id, email, full_name, role, is_active, email_verified) VALUES
(uuid_generate_v4(), 'admin@studentsmcq.com', 'System Administrator', 'admin', true, true);
*/

-- ============================================================================
-- TRIGGERS FOR AUTO-UPDATING STATISTICS
-- ============================================================================

-- Function to update question counts when questions are added/removed
CREATE OR REPLACE FUNCTION update_question_counts()
RETURNS TRIGGER AS $$
BEGIN
    -- Update exam count
    UPDATE exams SET 
        total_questions = (
            SELECT COUNT(*) FROM questions 
            WHERE exam_id = COALESCE(NEW.exam_id, OLD.exam_id) 
            AND status = 'published'
        )
    WHERE id = COALESCE(NEW.exam_id, OLD.exam_id);
    
    -- Update subject count
    UPDATE subjects SET 
        total_questions = (
            SELECT COUNT(*) FROM questions 
            WHERE subject_id = COALESCE(NEW.subject_id, OLD.subject_id) 
            AND status = 'published'
        )
    WHERE id = COALESCE(NEW.subject_id, OLD.subject_id);
    
    -- Update topic count
    IF COALESCE(NEW.topic_id, OLD.topic_id) IS NOT NULL THEN
        UPDATE topics SET 
            total_questions = (
                SELECT COUNT(*) FROM questions 
                WHERE topic_id = COALESCE(NEW.topic_id, OLD.topic_id) 
                AND status = 'published'
            )
        WHERE id = COALESCE(NEW.topic_id, OLD.topic_id);
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER trigger_update_question_counts_insert
    AFTER INSERT ON questions
    FOR EACH ROW
    EXECUTE FUNCTION update_question_counts();

CREATE TRIGGER trigger_update_question_counts_update
    AFTER UPDATE ON questions
    FOR EACH ROW
    EXECUTE FUNCTION update_question_counts();

CREATE TRIGGER trigger_update_question_counts_delete
    AFTER DELETE ON questions
    FOR EACH ROW
    EXECUTE FUNCTION update_question_counts();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create updated_at triggers for all relevant tables
CREATE TRIGGER trigger_update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_user_preferences_updated_at
    BEFORE UPDATE ON user_preferences
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_exams_updated_at
    BEFORE UPDATE ON exams
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_subjects_updated_at
    BEFORE UPDATE ON subjects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_topics_updated_at
    BEFORE UPDATE ON topics
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_questions_updated_at
    BEFORE UPDATE ON questions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_attempts_updated_at
    BEFORE UPDATE ON attempts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
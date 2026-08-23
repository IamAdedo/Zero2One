-- Zero2One Initial Schema
-- Migration: 20260822000000_init_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE track_type AS ENUM (
  'language',
  'role_frontend',
  'role_backend',
  'role_fullstack',
  'vibe_coding'
);

CREATE TYPE skill_level AS ENUM (
  'beginner',
  'intermediate',
  'advanced'
);

CREATE TYPE exercise_type AS ENUM (
  'unit_test',
  'prompt_spec_eval',
  'diff_verification'
);

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    avatar_url TEXT,
    xp_total INT DEFAULT 0,
    current_streak INT DEFAULT 0,
    max_streak INT DEFAULT 0,
    freeze_tokens INT DEFAULT 0 CHECK (freeze_tokens BETWEEN 0 AND 2),
    last_active_day DATE,
    timezone_offset VARCHAR(50) DEFAULT 'UTC',
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- ============================================================
-- TRACKS TABLE
-- ============================================================
CREATE TABLE tracks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    type track_type NOT NULL,
    primary_language VARCHAR(50) NOT NULL,
    description TEXT,
    estimated_hours INT DEFAULT 40,
    stack TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tracks_slug ON tracks(slug);

-- ============================================================
-- MODULES TABLE
-- ============================================================
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_capstone BOOLEAN DEFAULT FALSE,
    is_drill BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(track_id, sequence_order)
);

CREATE INDEX idx_modules_track_id ON modules(track_id);
CREATE INDEX idx_modules_sequence ON modules(track_id, sequence_order);

-- ============================================================
-- LESSONS TABLE
-- ============================================================
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content_md TEXT NOT NULL,
    starter_code TEXT NOT NULL,
    test_runner_type VARCHAR(50) NOT NULL,
    test_suite_json JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(module_id, sequence_order)
);

CREATE INDEX idx_lessons_module_id ON lessons(module_id);

-- ============================================================
-- VIBE CODING SPECS
-- ============================================================
CREATE TABLE vibe_coding_specs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    prd_template TEXT NOT NULL,
    system_rules TEXT,
    target_prompt TEXT NOT NULL,
    eval_criteria JSONB NOT NULL,
    expected_output_files JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_vibe_specs_module_id ON vibe_coding_specs(module_id);

-- ============================================================
-- USER PROGRESS
-- ============================================================
CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    passed_by_placement BOOLEAN DEFAULT FALSE,
    UNIQUE(user_id, lesson_id)
);

CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_lesson_id ON user_progress(lesson_id);

-- ============================================================
-- USER PLACEMENTS
-- ============================================================
CREATE TABLE user_placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('beginner', 'test_out')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, track_id)
);

-- ============================================================
-- ACHIEVEMENTS
-- ============================================================
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    icon_name VARCHAR(100) NOT NULL
);

CREATE TABLE user_achievements (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, achievement_id)
);

-- ============================================================
-- BOOKMARKS
-- ============================================================
CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
    module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
    track_id UUID REFERENCES tracks(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, lesson_id, module_id, track_id)
);

-- ============================================================
-- CERTIFICATIONS
-- ============================================================
CREATE TABLE certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    track_id UUID REFERENCES tracks(id) ON DELETE CASCADE,
    course_id UUID,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    certificate_url TEXT
);

-- ============================================================
-- RLS POLICIES
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE vibe_coding_specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own" ON users FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Tracks are publicly readable" ON tracks FOR SELECT USING (true);
CREATE POLICY "Modules are publicly readable" ON modules FOR SELECT USING (true);
CREATE POLICY "Lessons are publicly readable" ON lessons FOR SELECT USING (true);
CREATE POLICY "Vibe specs are publicly readable" ON vibe_coding_specs FOR SELECT USING (true);

CREATE POLICY "Users can read own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own placements" ON user_placements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own placements" ON user_placements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own placements" ON user_placements FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Achievements are publicly readable" ON achievements FOR SELECT USING (true);
CREATE POLICY "Users can read own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own bookmarks" ON bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own bookmarks" ON bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own bookmarks" ON bookmarks FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can read own certifications" ON certifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own certifications" ON certifications FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- SEED DATA
-- ============================================================
INSERT INTO achievements (code, title, description, icon_name) VALUES
  ('first_test', 'First Test', 'Pass your first lesson test suite.', 'FlaskConical'),
  ('streak_7', '7-Day Streak', 'Maintain a 7-day learning streak.', 'Flame'),
  ('streak_30', '30-Day Streak', 'Maintain a 30-day learning streak.', 'Flame'),
  ('capstone_1', 'Capstone Completer', 'Complete your first capstone project.', 'Trophy'),
  ('test_out', 'Test Out Elite', 'Test out of a track using placement diagnostics.', 'Zap'),
  ('polyglot', 'Polyglot', 'Complete lessons in 3+ different languages.', 'Code2'),
  ('speed_runner', 'Speed Runner', 'Complete a module in under 15 minutes.', 'Zap'),
  ('night_owl', 'Night Owl', 'Complete a lesson between 12am-5am.', 'Moon'),
  ('early_bird', 'Early Bird', 'Complete a lesson between 5am-8am.', 'Sunrise'),
  ('weekend_warrior', 'Weekend Warrior', 'Complete lessons on 10+ weekends.', 'Coffee')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================
CREATE OR REPLACE FUNCTION get_user_track_progress(p_user_id UUID, p_track_id UUID)
RETURNS TABLE (
  module_id UUID,
  module_title TEXT,
  module_order INT,
  lesson_id UUID,
  lesson_title TEXT,
  lesson_order INT,
  is_completed BOOLEAN,
  completed_at TIMESTAMPTZ,
  passed_by_placement BOOLEAN
) LANGUAGE sql STABLE AS $$
  SELECT
    m.id AS module_id,
    m.title AS module_title,
    m.sequence_order AS module_order,
    l.id AS lesson_id,
    l.title AS lesson_title,
    l.sequence_order AS lesson_order,
    COALESCE(up.is_completed, FALSE) AS is_completed,
    up.completed_at,
    COALESCE(up.passed_by_placement, FALSE) AS passed_by_placement
  FROM modules m
  JOIN lessons l ON l.module_id = m.id
  LEFT JOIN user_progress up ON up.lesson_id = l.id AND up.user_id = p_user_id
  WHERE m.track_id = p_track_id
  ORDER BY m.sequence_order, l.sequence_order;
$$;

CREATE OR REPLACE FUNCTION get_user_stats(p_user_id UUID)
RETURNS TABLE (
  xp_total INT,
  current_streak INT,
  max_streak INT,
  freeze_tokens INT,
  completed_lessons INT,
  total_lessons INT,
  completed_modules INT,
  total_modules INT
) LANGUAGE sql STABLE AS $$
  SELECT
    u.xp_total,
    u.current_streak,
    u.max_streak,
    u.freeze_tokens,
    COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.is_completed) AS completed_lessons,
    (SELECT COUNT(*) FROM lessons l JOIN modules m ON l.module_id = m.id) AS total_lessons,
    COUNT(DISTINCT m.id) FILTER (WHERE
      NOT EXISTS (
        SELECT 1 FROM lessons l2
        WHERE l2.module_id = m.id
        AND NOT EXISTS (
          SELECT 1 FROM user_progress up2
          WHERE up2.lesson_id = l2.id AND up2.user_id = p_user_id AND up2.is_completed
        )
      )
    ) AS completed_modules,
    (SELECT COUNT(*) FROM modules) AS total_modules
  FROM users u
  LEFT JOIN user_progress up ON up.user_id = u.id AND up.is_completed
  LEFT JOIN lessons l ON l.id = up.lesson_id
  LEFT JOIN modules m ON m.id = l.module_id
  WHERE u.id = p_user_id
  GROUP BY u.id, u.xp_total, u.current_streak, u.max_streak, u.freeze_tokens;
$$;

-- Zero2One Database Schema
-- Run this in Supabase SQL Editor
-- https://supabase.com/dashboard/project/_/sql/new

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE track_type AS ENUM (
  '\''language'\'',
  '\''role_frontend'\'',
  '\''role_backend'\'',
  '\''role_fullstack'\'',
  '\''vibe_coding'\''
);

CREATE TYPE skill_level AS ENUM (
  '\''beginner'\'',
  '\''intermediate'\'',
  '\''advanced'\''
);

CREATE TYPE exercise_type AS ENUM (
  '\''unit_test'\'',
  '\''prompt_spec_eval'\'',
  '\''diff_verification'\''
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
    timezone_offset VARCHAR(50) DEFAULT '\''UTC'\'',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for user lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);

-- ============================================================
-- TRACKS TABLE (7 Core Engineering Tracks)
-- ============================================================
CREATE TABLE tracks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    type track_type NOT NULL,
    primary_language VARCHAR(50) NOT NULL,
    description TEXT,
    estimated_hours INT DEFAULT 40,
    stack TEXT[], -- Array of technology names
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tracks_slug ON tracks(slug);

-- ============================================================
-- MODULES TABLE (50-Micro-Module Hierarchy)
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
-- VIBE CODING SPECS (Track 7 Extension)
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
-- USER PROGRESS & DIAGNOSTIC PLACEMENT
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

-- User placements table (for tracking Test Out mode per track)
CREATE TABLE user_placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('\''beginner'\'', '\''test_out'\'')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, track_id)
);

-- ============================================================
-- BADGES & ACHIEVEMENTS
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
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE vibe_coding_specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- Users: Users can read all, but only update their own
CREATE POLICY "Users can read all" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Tracks: Public read
CREATE POLICY "Tracks are publicly readable" ON tracks FOR SELECT USING (true);

-- Modules: Public read
CREATE POLICY "Modules are publicly readable" ON modules FOR SELECT USING (true);

-- Lessons: Public read
CREATE POLICY "Lessons are publicly readable" ON lessons FOR SELECT USING (true);

-- Vibe specs: Public read
CREATE POLICY "Vibe specs are publicly readable" ON vibe_coding_specs FOR SELECT USING (true);

-- User progress: Users can only access their own
CREATE POLICY "Users can read own progress" ON user_progress 
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress 
  FOR UPDATE USING (auth.uid() = user_id);

-- User placements: Users can only access their own
CREATE POLICY "Users can read own placements" ON user_placements 
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own placements" ON user_placements 
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own placements" ON user_placements 
  FOR UPDATE USING (auth.uid() = user_id);

-- Achievements: Public read
CREATE POLICY "Achievements are publicly readable" ON achievements FOR SELECT USING (true);

-- User achievements: Users can only access their own
CREATE POLICY "Users can read own achievements" ON user_achievements 
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- SEED: DEFAULT ACHIEVEMENTS
-- ============================================================
INSERT INTO achievements (code, title, description, icon_name) VALUES
  ('\''first_test'\'', '\''First Test'\'', '\''Pass your first lesson test suite.'\'', '\''FlaskConical'\''),
  ('\''streak_7'\'', '\''7-Day Streak'\'', '\''Maintain a 7-day learning streak.'\'', '\''Flame'\''),
  ('\''streak_30'\'', '\''30-Day Streak'\'', '\''Maintain a 30-day learning streak.'\'', '\''Flame'\''),
  ('\''capstone_1'\'', '\''Capstone Completer'\'', '\''Complete your first capstone project.'\'', '\''Trophy'\''),
  ('\''test_out'\'', '\''Test Out Elite'\'', '\''Test out of a track using placement diagnostics.'\'', '\''Zap'\''),
  ('\''polyglot'\'', '\''Polyglot'\'', '\''Complete lessons in 3+ different languages.'\'', '\''Code2'\''),
  ('\''speed_runner'\'', '\''Speed Runner'\'', '\''Complete a module in under 15 minutes.'\'', '\''Zap'\''),
  ('\''night_owl'\'', '\''Night Owl'\'', '\''Complete a lesson between 12am-5am.'\'', '\''Moon'\''),
  ('\''early_bird'\'', '\''Early Bird'\'', '\''Complete a lesson between 5am-8am.'\'', '\''Sunrise'\''),
  ('\''weekend_warrior'\'', '\''Weekend Warrior'\'', '\''Complete lessons on 10+ weekends.'\'', '\''Coffee'\'')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- SEED: TRACKS (7 Core Engineering Tracks)
-- ============================================================
INSERT INTO tracks (id, title, slug, type, primary_language, description, estimated_hours, stack) VALUES
  (
    '\''11111111-1111-1111-1111-111111111111'\'',
    '\''Full-Stack Go & React Architecture'\'',
    '\''go-react-fullstack'\'',
    '\''role_fullstack'\'',
    '\''Go'\'',
    '\''Memory, goroutines and net/http on the server; React 19 and streaming UI on the client. Ends with a containerised, CI-deployed product.'\'',
    120,
    ARRAY['\''Go'\'', '\''Concurrency'\'', '\''PostgreSQL'\'', '\''Redis'\'', '\''React 19'\'', '\''Docker'\'', '\''CI/CD'\'']
  ),
  (
    '\''22222222-2222-2222-2222-222222222222'\'',
    '\''Python Backend & Data Systems'\'',
    '\''python-backend-data'\'',
    '\''role_backend'\'',
    '\''Python'\'',
    '\''Python 3.12 internals through async FastAPI services, SQLAlchemy 2.0 modelling, Celery pipelines and PyTest discipline.'\'',
    110,
    ARRAY['\''Python 3.12'\'', '\''FastAPI'\'', '\''Asyncio'\'', '\''SQLAlchemy'\'', '\''Celery'\'', '\''PyTest'\'']
  ),
  (
    '\''33333333-3333-3333-3333-333333333333'\'',
    '\''Node.js Full-Stack TypeScript'\'',
    '\''node-typescript'\'',
    '\''language'\'',
    '\''TypeScript'\'',
    '\''Event loop internals, advanced generics, Fastify and Express services, Drizzle/Prisma data access and realtime sockets.'\'',
    100,
    ARRAY['\''ES6+'\'', '\''TypeScript'\'', '\''Fastify'\'', '\''Drizzle'\'', '\''Next.js'\'', '\''WebSockets'\'']
  ),
  (
    '\''44444444-4444-4444-4444-444444444444'\'',
    '\''Modern Frontend Engineering'\'',
    '\''modern-frontend'\'',
    '\''role_frontend'\'',
    '\''TypeScript'\'',
    '\''Semantic HTML and CSS architecture, Tailwind systems, React 19 patterns, Zustand and TanStack Query, motion and Core Web Vitals.'\'',
    90,
    ARRAY['\''HTML5'\'', '\''Tailwind'\'', '\''Vite'\'', '\''React 19'\'', '\''Zustand'\'', '\''TanStack Query'\'']
  ),
  (
    '\''55555555-5555-5555-5555-555555555555'\'',
    '\''DevOps, Cloud & Systems Infrastructure'\'',
    '\''devops-cloud'\'',
    '\''role_backend'\'',
    '\''Bash'\'',
    '\''Shell fluency, multi-stage Docker builds, Kubernetes workloads, Terraform state and observability with Prometheus and Grafana.'\'',
    105,
    ARRAY['\''Bash'\'', '\''Docker'\'', '\''Kubernetes'\'', '\''Terraform'\'', '\''GitHub Actions'\'', '\''Grafana'\'']
  ),
  (
    '\''66666666-6666-6666-6666-666666666666'\'',
    '\''AI & Applied Machine Learning'\'',
    '\''ai-applied-ml'\'',
    '\''language'\'',
    '\''Python'\'',
    '\''Numerical Python, model APIs, LangChain orchestration, pgvector and Pinecone retrieval, and production RAG workflows.'\'',
    115,
    ARRAY['\''NumPy'\'', '\''OpenAI'\'', '\''LangChain'\'', '\''pgvector'\'', '\''Pinecone'\'', '\''RAG'\'']
  ),
  (
    '\''77777777-7777-7777-7777-777777777777'\'',
    '\''Vibe Coding & AI-Driven Product Engineering'\'',
    '\''vibe-coding'\'',
    '\''vibe_coding'\'',
    '\''Prompt'\'',
    '\''Context window economics, rules files, MCP tooling, PRD drafting and agent orchestration — culminating in a 48-hour SaaS launch.'\'',
    80,
    ARRAY['\''Context'\'', '\'''.cursorrules'\'', '\''MCP'\'', '\''PRD'\'', '\''Agents'\'', '\''Ship in 48h'\'']
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: MODULES FOR TRACK 1 (Go/React)
-- ============================================================
-- 50 modules: 10 lessons + 1 drill + 1 capstone per cycle, repeated 4 times + 2 extra
-- Cycle 1: Modules 1-12
INSERT INTO modules (id, track_id, sequence_order, title, description, is_capstone, is_drill) VALUES
  ('\''11111111-1111-1111-1111-111111111111'\'', '\''11111111-1111-1111-1111-111111111111'\'', 1, '\''Go Syntax & The Type System'\'', '\''Variables, constants, basic types, and type inference.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111112'\'', '\''11111111-1111-1111-1111-111111111111'\'', 2, '\''Memory, Pointers & Allocation'\'', '\''Stack vs heap, escape analysis, and garbage collection basics.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111113'\'', '\''11111111-1111-1111-1111-111111111111'\'', 3, '\''Goroutines, Channels & Select'\'', '\''Concurrency primitives, channel patterns, and select statements.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111114'\'', '\''11111111-1111-1111-1111-111111111111'\'', 4, '\''net/http From First Principles'\'', '\''Building HTTP servers without frameworks.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111115'\'', '\''11111111-1111-1111-1111-111111111111'\'', 5, '\''PostgreSQL Access Patterns'\'', '\''database/sql, prepared statements, and connection pooling.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111116'\'', '\''11111111-1111-1111-1111-111111111111'\'', 6, '\''Redis Caching & Rate Limits'\'', '\''Redis client, TTL strategies, and token bucket rate limiting.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111117'\'', '\''11111111-1111-1111-1111-111111111111'\'', 7, '\''React 19 Rendering Model'\'', '\''Server components, streaming, and Suspense boundaries.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111118'\'', '\''11111111-1111-1111-1111-111111111111'\'', 8, '\''App Router & Server Components'\'', '\''Next.js 14+ routing, layouts, and data fetching.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111119'\'', '\''11111111-1111-1111-1111-111111111111'\'', 9, '\''WebSockets & Realtime State'\'', '\''Gorilla WebSocket, message broadcasting, and React integration.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111120'\'', '\''11111111-1111-1111-1111-111111111111'\'', 10, '\''Docker Multi-Stage Builds'\'', '\''Optimized Go images, build args, and multi-arch support.'\'', FALSE, FALSE),
  ('\''11111111-1111-1111-1111-111111111121'\'', '\''11111111-1111-1111-1111-111111111111'\'', 11, '\''Edge-Case Drill: Race Conditions'\'', '\''Detecting and fixing data races in concurrent Go code.'\'', FALSE, TRUE),
  ('\''11111111-1111-1111-1111-111111111122'\'', '\''11111111-1111-1111-1111-111111111111'\'', 12, '\''Capstone: Deployed Go + React Product'\'', '\''End-to-end deployment with CI/CD pipeline.'\'', TRUE, FALSE)
ON CONFLICT (track_id, sequence_order) DO NOTHING;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================
-- Function to get user progress for a track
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

-- Function to get user stats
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

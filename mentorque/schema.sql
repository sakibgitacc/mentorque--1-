-- ============================================
-- MentorQue Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable vector extension (for RAG embeddings)
CREATE EXTENSION IF NOT EXISTS vector;

-- ─────────────────────────────────────────
-- TABLE: users (all roles in one table)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('user', 'mentor', 'admin')),
  tags          TEXT[] DEFAULT '{}',
  description   TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- TABLE: mentor_metadata (admin manages)
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mentor_metadata (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id   UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  tags        TEXT[] DEFAULT '{}',
  description TEXT,
  company     TEXT,
  domain      TEXT,
  embedding   vector(768),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- TABLE: availability
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS availability (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  day_of_week   INT CHECK (day_of_week BETWEEN 0 AND 6),
  start_time    TIME NOT NULL,
  end_time      TIME NOT NULL,
  is_recurring  BOOLEAN DEFAULT TRUE,
  date          DATE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_time CHECK (end_time > start_time)
);

-- ─────────────────────────────────────────
-- TABLE: calls
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS calls (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(id),
  mentor_id     UUID REFERENCES users(id),
  call_type     TEXT NOT NULL CHECK (call_type IN (
                  'resume_revamp',
                  'job_market_guidance',
                  'mock_interview'
                )),
  scheduled_at  TIMESTAMPTZ NOT NULL,
  duration_mins INT DEFAULT 60,
  status        TEXT DEFAULT 'scheduled' CHECK (status IN (
                  'scheduled', 'completed', 'cancelled'
                )),
  booked_by     UUID REFERENCES users(id),
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_availability_user ON availability(user_id);
CREATE INDEX IF NOT EXISTS idx_calls_user ON calls(user_id);
CREATE INDEX IF NOT EXISTS idx_calls_mentor ON calls(mentor_id);
CREATE INDEX IF NOT EXISTS idx_calls_scheduled ON calls(scheduled_at);

-- User profiles for personalized experience
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  display_name TEXT,
  user_type TEXT NOT NULL DEFAULT 'general',
  exam_type TEXT,
  exam_date DATE,
  study_hours_per_day INTEGER DEFAULT 6,
  stress_level_baseline INTEGER DEFAULT 5,
  goals TEXT[],
  subjects TEXT[],
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Study sessions (Pomodoro tracker)
CREATE TABLE study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  subject TEXT,
  duration_minutes INTEGER NOT NULL,
  break_minutes INTEGER DEFAULT 5,
  completed BOOLEAN DEFAULT false,
  mood_before INTEGER,
  mood_after INTEGER,
  focus_quality INTEGER CHECK (focus_quality >= 1 AND focus_quality <= 10),
  distractions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI companion chat messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  context_mood TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily wellness plans
CREATE TABLE daily_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  plan_date DATE NOT NULL,
  tasks JSONB DEFAULT '[]',
  wellness_goals TEXT[],
  completed BOOLEAN DEFAULT false,
  overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 10),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_plans ENABLE ROW LEVEL SECURITY;

-- RLS for user_profiles
CREATE POLICY "select_own_profile" ON user_profiles FOR SELECT TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_profile" ON user_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_profile" ON user_profiles FOR UPDATE TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- RLS for study_sessions
CREATE POLICY "select_own_sessions" ON study_sessions FOR SELECT TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_sessions" ON study_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_sessions" ON study_sessions FOR UPDATE TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- RLS for chat_messages
CREATE POLICY "select_own_chat" ON chat_messages FOR SELECT TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_chat" ON chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id);

-- RLS for daily_plans
CREATE POLICY "select_own_plans" ON daily_plans FOR SELECT TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_plans" ON daily_plans FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_plans" ON daily_plans FOR UPDATE TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- Add exam-specific and new achievements
INSERT INTO achievements (badge_id, name, description, icon, points, requirement_type, requirement_value) VALUES
('exam_warrior', 'Exam Warrior', 'Log mood every day for 14 days during exam prep', '⚔️', 400, 'streak', 14),
('focus_master', 'Focus Master', 'Complete 20 Pomodoro study sessions', '⏱️', 350, 'study_sessions', 20),
('burnout_buster', 'Burnout Buster', 'Recover from a burnout risk score above 7', '🛡️', 500, 'burnout_recovery', 1),
('ai_buddy', 'AI Buddy', 'Have 10 conversations with your AI companion', '🤖', 200, 'chat_sessions', 10),
('planner_pro', 'Planner Pro', 'Complete 7 daily wellness plans', '📋', 300, 'daily_plans', 7),
('stress_slayer', 'Stress Slayer', 'Complete 15 breathing exercises', '💨', 250, 'breathing', 15),
('deep_thinker', 'Deep Thinker', 'Write 10 detailed journal entries (200+ words)', '🧠', 300, 'long_journals', 10),
('comeback_kid', 'Comeback Kid', 'Improve mood score by 3+ points in a single day', '📈', 350, 'mood_improvement', 3)
ON CONFLICT (badge_id) DO NOTHING;

-- Indexes
CREATE INDEX idx_sessions_user_date ON study_sessions(user_id, created_at DESC);
CREATE INDEX idx_chat_user_date ON chat_messages(user_id, created_at DESC);
CREATE INDEX idx_profiles_user ON user_profiles(user_id);
CREATE INDEX idx_plans_user_date ON daily_plans(user_id, plan_date DESC);
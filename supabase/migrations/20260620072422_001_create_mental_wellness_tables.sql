-- Moods table for tracking daily mood entries
CREATE TABLE moods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  mood_category TEXT NOT NULL,
  mood_score INTEGER NOT NULL CHECK (mood_score >= 1 AND mood_score <= 10),
  notes TEXT,
  activities TEXT[],
  triggers TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User progress table for gamification
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  total_points INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  last_check_in DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements/badges definitions
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  points INTEGER NOT NULL,
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL
);

-- Wellness activities log
CREATE TABLE wellness_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  activity_type TEXT NOT NULL,
  duration_minutes INTEGER,
  completed BOOLEAN DEFAULT false,
  mood_before TEXT,
  mood_after TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Journal entries
CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  mood_category TEXT,
  gratitude_list TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE moods ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellness_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for moods
CREATE POLICY "select_own_moods" ON moods FOR SELECT
  TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_moods" ON moods FOR INSERT
  TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_moods" ON moods FOR UPDATE
  TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "delete_own_moods" ON moods FOR DELETE
  TO authenticated USING (auth.uid()::text = user_id);

-- RLS Policies for user_progress
CREATE POLICY "select_own_progress" ON user_progress FOR SELECT
  TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_progress" ON user_progress FOR INSERT
  TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_progress" ON user_progress FOR UPDATE
  TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- RLS Policies for wellness_activities
CREATE POLICY "select_own_activities" ON wellness_activities FOR SELECT
  TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_activities" ON wellness_activities FOR INSERT
  TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "update_own_activities" ON wellness_activities FOR UPDATE
  TO authenticated USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

-- RLS Policies for journal_entries
CREATE POLICY "select_own_journal" ON journal_entries FOR SELECT
  TO authenticated USING (auth.uid()::text = user_id);
CREATE POLICY "insert_own_journal" ON journal_entries FOR INSERT
  TO authenticated WITH CHECK (auth.uid()::text = user_id);
CREATE POLICY "delete_own_journal" ON journal_entries FOR DELETE
  TO authenticated USING (auth.uid()::text = user_id);

-- Insert default achievements
INSERT INTO achievements (badge_id, name, description, icon, points, requirement_type, requirement_value) VALUES
('first_checkin', 'First Steps', 'Complete your first mood check-in', '🌱', 50, 'checkins', 1),
('week_streak', 'Week Warrior', 'Maintain a 7-day streak', '🔥', 200, 'streak', 7),
('mood_explorer', 'Mood Explorer', 'Log all 8 mood categories', '🧭', 150, 'categories', 8),
('zen_master', 'Zen Master', 'Complete 10 meditation sessions', '🧘', 300, 'meditations', 10),
('gratitude_guru', 'Gratitude Guru', 'Write 20 gratitude entries', '🙏', 250, 'gratitude', 20),
('wellness_champion', 'Wellness Champion', 'Reach level 5', '🏆', 500, 'level', 5),
('consistency_king', 'Consistency King', 'Maintain a 30-day streak', '👑', 1000, 'streak', 30),
('mood_analyst', 'Mood Analyst', 'Log 100 mood entries', '📊', 400, 'checkins', 100);

-- Create indexes for better performance
CREATE INDEX idx_moods_user_date ON moods(user_id, created_at DESC);
CREATE INDEX idx_activities_user_date ON wellness_activities(user_id, created_at DESC);
CREATE INDEX idx_journal_user_date ON journal_entries(user_id, created_at DESC);
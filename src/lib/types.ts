export interface UserProgress {
  id: string
  user_id: string
  total_points: number
  current_streak: number
  longest_streak: number
  level: number
  xp: number
  badges: string[]
  last_check_in: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  display_name: string
  user_type: 'student' | 'professional' | 'general' | 'athlete' | 'parent' | 'creative'
  exam_type: string | null
  exam_date: string | null
  study_hours_per_day: number
  stress_level_baseline: number
  goals: string[]
  subjects: string[]
  onboarding_completed: boolean
  created_at: string
}

export interface MoodEntry {
  id: string
  user_id: string
  mood_category: string
  mood_score: number
  notes: string | null
  activities: string[]
  triggers: string[]
  created_at: string
}

export interface WellnessActivity {
  id: string
  user_id: string
  activity_type: string
  duration_minutes: number | null
  completed: boolean
  mood_before: string | null
  mood_after: string | null
  created_at: string
}

export interface JournalEntry {
  id: string
  user_id: string
  title: string | null
  content: string
  mood_category: string | null
  gratitude_list: string[]
  created_at: string
}

export interface Achievement {
  id: string
  badge_id: string
  name: string
  description: string
  icon: string
  points: number
  requirement_type: string
  requirement_value: number
}

export interface StudySession {
  id: string
  user_id: string
  subject: string | null
  duration_minutes: number
  break_minutes: number
  completed: boolean
  mood_before: number | null
  mood_after: number | null
  focus_quality: number | null
  distractions: number
  created_at: string
}

export interface ChatMessage {
  id: string
  user_id: string
  role: 'user' | 'assistant'
  content: string
  context_mood?: string
  created_at: string
}

export interface DailyPlan {
  id: string
  user_id: string
  plan_date: string
  tasks: PlanTask[]
  wellness_goals: string[]
  completed: boolean
  overall_rating: number | null
  created_at: string
}

export interface PlanTask {
  id: string
  title: string
  type: 'study' | 'wellness' | 'break' | 'social'
  duration: number
  done: boolean
}

export interface MoodCategory {
  emoji: string
  color: string
  description: string
  activities: string[]
  questions: string[]
}

export interface WellnessActivityType {
  name: string
  icon: string
  xp: number
  duration_options: number[]
}

export interface EmotionalStory {
  title: string
  message: string
  tip: string
}

export interface BurnoutScore {
  score: number
  level: 'low' | 'moderate' | 'high' | 'critical'
  factors: string[]
  recommendations: string[]
}

export interface ExamInfo {
  name: string
  fullName: string
  icon: string
  color: string
  subjects: string[]
  description: string
  stressFactors: string[]
}

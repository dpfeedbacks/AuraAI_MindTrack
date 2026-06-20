import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { UserProgress, UserProfile, Achievement } from './lib/types'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import MoodCheckIn from './components/MoodCheckIn'
import WellnessActivities from './components/WellnessActivities'
import Journal from './components/Journal'
import Insights from './components/Insights'
import Achievements from './components/Achievements'
import ExportData from './components/ExportData'
import Welcome from './components/Welcome'
import AICompanion from './components/AICompanion'
import FocusTimer from './components/FocusTimer'
import BurnoutDetector from './components/BurnoutDetector'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'mood', label: 'Mood Log', icon: '📊' },
  { id: 'ai', label: 'AI Companion', icon: '🤖' },
  { id: 'focus', label: 'Focus Timer', icon: '⏱️' },
  { id: 'burnout', label: 'Burnout Check', icon: '🔥' },
  { id: 'wellness', label: 'Activities', icon: '🧘' },
  { id: 'journal', label: 'Journal', icon: '📔' },
  { id: 'insights', label: 'Insights', icon: '📈' },
  { id: 'achievements', label: 'Badges', icon: '🏆' },
  { id: 'export', label: 'Export', icon: '📤' },
]

function App() {
  const [userId, setUserId] = useState<string | null>(null)
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    if (userId) {
      loadUserData()
    }
  }, [userId])

  const loadUserData = async () => {
    if (!userId) return
    try {
      const [progressRes, profileRes] = await Promise.all([
        supabase.from('user_progress').select('*').eq('user_id', userId).single(),
        supabase.from('user_profiles').select('*').eq('user_id', userId).single(),
      ])

      if (progressRes.error || !progressRes.data) {
        const { data } = await supabase.from('user_progress').insert([{
          user_id: userId, total_points: 0, current_streak: 0, longest_streak: 0, level: 1, xp: 0, badges: [],
        }]).select().single()
        setUserProgress(data)
      } else {
        setUserProgress(progressRes.data)
      }

      if (!profileRes.error && profileRes.data) {
        setUserProfile(profileRes.data)
      }
    } catch (err) {
      console.error('Error loading user data:', err)
    }
  }

  const updateXP = async (xpGained: number): Promise<{ newLevel: number; levelsGained: number; earnedBadges: string[] }> => {
    if (!userId || !userProgress) return { newLevel: 1, levelsGained: 0, earnedBadges: [] }

    const newXP = userProgress.xp + xpGained
    const oldLevel = userProgress.level
    const newLevel = Math.floor(newXP / 100) + 1
    const levelsGained = newLevel - oldLevel

    const earnedBadges: string[] = []
    const { data: achievements } = await supabase.from('achievements').select('*')

    if (achievements) {
      for (const achievement of achievements as Achievement[]) {
        if (!userProgress.badges?.includes(achievement.badge_id)) {
          if (await checkAchievement(achievement)) {
            earnedBadges.push(achievement.badge_id)
          }
        }
      }
    }

    const newBadges = [...(userProgress.badges || []), ...earnedBadges]
    const { data } = await supabase.from('user_progress').update({
      xp: newXP, level: newLevel,
      total_points: userProgress.total_points + xpGained,
      badges: newBadges,
    }).eq('user_id', userId).select().single()

    if (data) setUserProgress(data)
    return { newLevel, levelsGained, earnedBadges }
  }

  const checkAchievement = async (achievement: Achievement): Promise<boolean> => {
    if (!userId) return false
    try {
      if (achievement.requirement_type === 'checkins') {
        const { count } = await supabase.from('moods').select('*', { count: 'exact', head: true }).eq('user_id', userId)
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'streak') {
        return (userProgress?.longest_streak || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'level') {
        return (userProgress?.level || 1) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'meditations') {
        const { count } = await supabase.from('wellness_activities').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('activity_type', 'meditation')
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'breathing') {
        const { count } = await supabase.from('wellness_activities').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('activity_type', 'breathing')
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'study_sessions') {
        const { count } = await supabase.from('study_sessions').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('completed', true)
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'chat_sessions') {
        const { count } = await supabase.from('chat_messages').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('role', 'user')
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'gratitude') {
        const { count } = await supabase.from('journal_entries').select('*', { count: 'exact', head: true }).eq('user_id', userId).not('gratitude_list', 'is', null)
        return (count || 0) >= achievement.requirement_value
      } else if (achievement.requirement_type === 'categories') {
        const { data } = await supabase.from('moods').select('mood_category').eq('user_id', userId)
        const cats = new Set(data?.map(d => d.mood_category) || [])
        return cats.size >= achievement.requirement_value
      } else if (achievement.requirement_type === 'long_journals') {
        const { data } = await supabase.from('journal_entries').select('content').eq('user_id', userId)
        const longOnes = (data || []).filter(e => e.content.length >= 200)
        return longOnes.length >= achievement.requirement_value
      }
    } catch (err) {
      console.error('Error checking achievement:', err)
    }
    return false
  }

  const updateStreak = async (): Promise<number> => {
    if (!userId || !userProgress) return 1
    const today = new Date().toISOString().split('T')[0]
    const lastCheckin = userProgress.last_check_in

    let newStreak = 1
    if (lastCheckin) {
      const last = new Date(lastCheckin)
      const todayDate = new Date(today)
      const diffDays = Math.floor((todayDate.getTime() - last.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays === 0) return userProgress.current_streak || 0
      else if (diffDays === 1) newStreak = (userProgress.current_streak || 0) + 1
    }

    const longest = Math.max(userProgress.longest_streak || 0, newStreak)
    const { data } = await supabase.from('user_progress').update({
      current_streak: newStreak, longest_streak: longest, last_check_in: today,
    }).eq('user_id', userId).select().single()

    if (data) setUserProgress(data)
    return newStreak
  }

  const handleLogin = async (username: string, profile: Partial<UserProfile>) => {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(username.toLowerCase()))
    const uid = Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).slice(0, 16).join('')
    setUserId(uid)

    // Save profile
    try {
      const { data: existing } = await supabase.from('user_profiles').select('id').eq('user_id', uid).single()
      if (!existing) {
        const { data } = await supabase.from('user_profiles').insert([{ user_id: uid, ...profile }]).select().single()
        setUserProfile(data)
      }
    } catch (err) {
      console.error('Error saving profile:', err)
    }
  }

  if (!userId) {
    return <Welcome onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen p-3 md:p-6">
      <div className="max-w-6xl mx-auto">
        <Header progress={userProgress} profile={userProfile} />

        {/* Tab Navigation */}
        <div className="mt-4 overflow-x-auto">
          <div className="flex gap-1.5 min-w-max pb-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="mt-4 bg-white/90 backdrop-blur-sm rounded-2xl p-5 md:p-7 shadow-xl border border-white/50">
          {activeTab === 'dashboard' && (
            <Dashboard userId={userId} profile={userProfile} progress={userProgress} onTabChange={setActiveTab} />
          )}
          {activeTab === 'mood' && (
            <MoodCheckIn userId={userId} profile={userProfile} onUpdateXP={updateXP} onUpdateStreak={updateStreak} />
          )}
          {activeTab === 'ai' && (
            <AICompanion userId={userId} profile={userProfile} />
          )}
          {activeTab === 'focus' && (
            <FocusTimer userId={userId} profile={userProfile} onUpdateXP={updateXP} />
          )}
          {activeTab === 'burnout' && (
            <BurnoutDetector userId={userId} profile={userProfile} />
          )}
          {activeTab === 'wellness' && (
            <WellnessActivities userId={userId} onUpdateXP={updateXP} />
          )}
          {activeTab === 'journal' && (
            <Journal userId={userId} onUpdateXP={updateXP} />
          )}
          {activeTab === 'insights' && (
            <Insights userId={userId} profile={userProfile} />
          )}
          {activeTab === 'achievements' && (
            <Achievements userId={userId} progress={userProgress} />
          )}
          {activeTab === 'export' && (
            <ExportData userId={userId} progress={userProgress} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App

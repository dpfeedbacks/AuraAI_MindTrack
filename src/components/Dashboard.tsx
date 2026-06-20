import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { getExamDaysRemaining, EXAM_TYPES, getMoodColor, getMoodLabel } from '../lib/wellness'
import { UserProfile, UserProgress, MoodEntry } from '../lib/types'
import { format, subDays } from 'date-fns'

interface DashboardProps {
  userId: string
  profile: UserProfile | null
  progress: UserProgress | null
  onTabChange: (tab: string) => void
}

export default function Dashboard({ userId, profile, progress, onTabChange }: DashboardProps) {
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([])
  const [todaySessions, setTodaySessions] = useState(0)
  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({})
  const [todayMoodLogged, setTodayMoodLogged] = useState(false)
  const [loading, setLoading] = useState(true)

  const daysRemaining = getExamDaysRemaining(profile?.exam_date || null)
  const examInfo = profile?.exam_type ? EXAM_TYPES[profile.exam_type] : null

  const xpForNextLevel = ((progress?.level || 1)) * 100
  const currentLevelXP = ((progress?.level || 1) - 1) * 100
  const xpProgress = ((progress?.xp || 0) - currentLevelXP) / (xpForNextLevel - currentLevelXP) * 100

  useEffect(() => {
    loadDashboardData()
  }, [userId])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      const today = new Date().toISOString().split('T')[0]

      const [moodsRes, sessionsRes, heatmapRes] = await Promise.all([
        supabase.from('moods').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(28),
        supabase.from('study_sessions').select('*').eq('user_id', userId).gte('created_at', today).eq('completed', true),
        supabase.from('moods').select('created_at, mood_score').eq('user_id', userId).gte('created_at', subDays(new Date(), 84).toISOString()).order('created_at', { ascending: true }),
      ])

      const moods = moodsRes.data || []
      setRecentMoods(moods)
      setTodaySessions(sessionsRes.data?.length || 0)

      const todayMoods = moods.filter(m => m.created_at.startsWith(today))
      setTodayMoodLogged(todayMoods.length > 0)

      const map: Record<string, number[]> = {}
      ;(heatmapRes.data || []).forEach(m => {
        const d = m.created_at.split('T')[0]
        if (!map[d]) map[d] = []
        map[d].push(m.mood_score)
      })
      const avgMap: Record<string, number> = {}
      Object.entries(map).forEach(([d, scores]) => {
        avgMap[d] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      })
      setHeatmapData(avgMap)
    } catch (err) {
      console.error('Error loading dashboard:', err)
    }
    setLoading(false)
  }

  // Generate 12-week heatmap grid
  const heatmapDays = Array.from({ length: 84 }, (_, i) => {
    const d = subDays(new Date(), 83 - i)
    const key = format(d, 'yyyy-MM-dd')
    return { date: d, key, score: heatmapData[key] || 0 }
  })

  const getHeatmapColor = (score: number) => {
    if (score === 0) return 'bg-gray-100'
    if (score <= 3) return 'bg-red-300'
    if (score <= 5) return 'bg-yellow-300'
    if (score <= 7) return 'bg-emerald-300'
    return 'bg-emerald-500'
  }

  const avgMood7d = recentMoods.length > 0
    ? (recentMoods.slice(0, 7).reduce((a, b) => a + b.mood_score, 0) / Math.min(recentMoods.length, 7)).toFixed(1)
    : null

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500 mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Loading your dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {profile?.display_name || 'there'} 👋
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">{format(new Date(), 'EEEE, MMMM d')} • {profile?.exam_type ? `${profile.exam_type} Preparation` : 'Wellness Dashboard'}</p>
        </div>
        {!todayMoodLogged && (
          <button
            onClick={() => onTabChange('mood')}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-medium hover:opacity-90 animate-pulse"
          >
            📊 Log Today's Mood
          </button>
        )}
      </div>

      {/* Exam Countdown */}
      {examInfo && daysRemaining !== null && (
        <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, ${examInfo.color}dd, ${examInfo.color}99)` }}>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <div className="text-sm font-medium opacity-80">{examInfo.icon} {examInfo.fullName}</div>
              <div className="text-4xl font-bold mt-1">{daysRemaining}</div>
              <div className="text-sm opacity-80">days remaining</div>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-80 mb-1">Study subjects</p>
              <div className="flex flex-wrap gap-1 justify-end">
                {examInfo.subjects.slice(0, 4).map(s => (
                  <span key={s} className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{s}</span>
                ))}
              </div>
            </div>
          </div>
          {daysRemaining <= 30 && (
            <div className="mt-3 bg-white/20 rounded-lg px-3 py-2 text-sm">
              {daysRemaining <= 7
                ? '🔥 Final stretch! Trust your preparation. Focus on revision and rest.'
                : daysRemaining <= 14
                ? '⚡ 2 weeks out — prioritise strong sleep and daily mindfulness now.'
                : '📅 One month to go — maintain your rhythm and avoid burnout.'}
            </div>
          )}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Level', value: progress?.level || 1, icon: '⭐', color: 'text-yellow-600' },
          { label: '7-Day Mood Avg', value: avgMood7d ? `${avgMood7d}/10` : '—', icon: '📊', color: 'text-blue-600' },
          { label: 'Current Streak', value: `${progress?.current_streak || 0}🔥`, icon: '🔥', color: 'text-orange-600' },
          { label: 'Focus Sessions', value: todaySessions, icon: '⏱️', color: 'text-purple-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
            <div className="text-xl mb-1">{stat.icon}</div>
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* XP Progress */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-medium text-gray-700">Level {progress?.level || 1} Progress</span>
          <span className="text-gray-500">{progress?.xp || 0} / {xpForNextLevel} XP</span>
        </div>
        <div className="bg-gray-100 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(xpProgress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">{Math.max(0, xpForNextLevel - (progress?.xp || 0))} XP to Level {(progress?.level || 1) + 1}</p>
      </div>

      {/* Mood Heatmap */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-800">Mood Calendar (12 weeks)</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="flex gap-1">
              {['bg-gray-100', 'bg-red-300', 'bg-yellow-300', 'bg-emerald-300', 'bg-emerald-500'].map(c => (
                <div key={c} className={`w-3 h-3 rounded-sm ${c}`} />
              ))}
            </div>
            <span>Low → High</span>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-1">
          {heatmapDays.map((day, i) => (
            <div
              key={i}
              title={`${format(day.date, 'MMM d')}${day.score ? `: ${day.score}/10` : ': No data'}`}
              className={`w-full aspect-square rounded-sm cursor-default ${getHeatmapColor(day.score)}`}
            />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: '📊', label: 'Log Mood', tab: 'mood', color: 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100' },
            { icon: '🤖', label: 'Talk to AI', tab: 'ai', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100' },
            { icon: '⏱️', label: 'Start Focus Timer', tab: 'focus', color: 'bg-purple-50 border-purple-200 hover:bg-purple-100' },
            { icon: '🔥', label: 'Check Burnout', tab: 'burnout', color: 'bg-red-50 border-red-200 hover:bg-red-100' },
          ].map(action => (
            <button
              key={action.tab}
              onClick={() => onTabChange(action.tab)}
              className={`p-4 rounded-xl border-2 ${action.color} text-left transition-all card-hover`}
            >
              <div className="text-2xl mb-1">{action.icon}</div>
              <div className="font-medium text-gray-800 text-sm">{action.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Mood Entries */}
      {recentMoods.length > 0 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-3">Recent Mood Entries</h3>
          <div className="space-y-2">
            {recentMoods.slice(0, 5).map(mood => (
              <div key={mood.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: getMoodColor(mood.mood_score) }}
                >
                  {mood.mood_score}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-800">{mood.mood_category}</div>
                  <div className="text-xs text-gray-500">{getMoodLabel(mood.mood_score)}</div>
                </div>
                <div className="text-xs text-gray-400">{format(new Date(mood.created_at), 'MMM d')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { MoodEntry } from '../lib/types'
import { WellnessAI, getMoodCategoriesForUserType } from '../lib/wellness'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import { format, subDays } from 'date-fns'
import { UserProfile } from '../lib/types'

interface InsightsProps {
  userId: string
  profile: UserProfile | null
}

export default function Insights({ userId, profile }: InsightsProps) {
  const [moodData, setMoodData] = useState<MoodEntry[]>([])
  const [insights, setInsights] = useState<ReturnType<typeof WellnessAI.analyzePatterns> | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d')

  useEffect(() => {
    loadData()
  }, [userId, timeRange])

  const loadData = async () => {
    setLoading(true)
    try {
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const { data } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', subDays(new Date(), days).toISOString())
        .order('created_at', { ascending: false })
      setMoodData(data || [])
      setInsights(WellnessAI.analyzePatterns(data || []))
    } catch (err) {
      console.error('Error loading insights:', err)
    }
    setLoading(false)
  }

  const moodCategories = getMoodCategoriesForUserType(profile?.user_type || 'general')

  const chartData = [...moodData].reverse().map(m => ({
    date: format(new Date(m.created_at), 'MMM d'),
    score: m.mood_score,
    category: m.mood_category,
  }))

  const categoryData = Object.values(
    moodData.reduce((acc, m) => {
      acc[m.mood_category] = acc[m.mood_category] || { category: m.mood_category, total: 0, count: 0 }
      acc[m.mood_category].total += m.mood_score
      acc[m.mood_category].count += 1
      return acc
    }, {} as Record<string, { category: string; total: number; count: number }>)
  ).map(c => ({ ...c, avg: Math.round((c.total / c.count) * 10) / 10 }))
    .sort((a, b) => b.avg - a.avg)

  // Radar data for category overview
  const radarData = Object.entries(moodCategories).slice(0, 8).map(([key]) => {
    const entries = moodData.filter(m => m.mood_category === key)
    const avg = entries.length > 0 ? entries.reduce((a, b) => a + b.mood_score, 0) / entries.length : 0
    return { subject: key.split(' ')[0], score: Math.round(avg * 10) / 10 }
  }).filter(d => d.score > 0)

  // Trend analysis
  const triggerCounts: Record<string, number> = {}
  moodData.forEach(m => {
    ;(m.triggers || []).forEach(t => { triggerCounts[t] = (triggerCounts[t] || 0) + 1 })
  })
  const topTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)

  const activityCounts: Record<string, number> = {}
  moodData.forEach(m => {
    ;(m.activities || []).forEach(a => { activityCounts[a] = (activityCounts[a] || 0) + 1 })
  })
  const topActivities = Object.entries(activityCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)

  if (loading) {
    return <div className="text-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500 mx-auto" /></div>
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Wellness Insights</h2>
          <p className="text-gray-500 text-sm mt-1">AI-powered analysis of your mood patterns</p>
        </div>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${timeRange === r ? 'bg-emerald-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* AI Insight Banner */}
      {insights && (
        <div className={`p-4 rounded-xl border-l-4 mb-6 ${insights.trend === 'improving' ? 'bg-emerald-50 border-emerald-500' : insights.trend === 'declining' ? 'bg-red-50 border-red-500' : 'bg-blue-50 border-blue-500'}`}>
          <p className={`font-semibold mb-1 ${insights.trend === 'improving' ? 'text-emerald-700' : insights.trend === 'declining' ? 'text-red-700' : 'text-blue-700'}`}>
            🤖 AI Pattern Analysis
          </p>
          <p className={insights.trend === 'improving' ? 'text-emerald-600 text-sm' : insights.trend === 'declining' ? 'text-red-600 text-sm' : 'text-blue-600 text-sm'}>
            {insights.insight}
          </p>
          <p className="text-gray-400 text-xs mt-1">Confidence: {Math.round(insights.confidence * 100)}% based on {insights.totalEntries} entries</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Entries', value: insights?.totalEntries || 0, icon: '📊' },
          { label: 'Avg Score', value: insights?.averageScore || 0, icon: '⭐' },
          { label: 'Trend', value: insights?.trend || 'stable', icon: '📈' },
          { label: 'Top Category', value: insights?.mostCommonCategory?.split(' ')[0] || '—', icon: '🎯' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
            <div className="text-xl mb-1">{s.icon}</div>
            <div className="text-lg font-bold text-gray-800 capitalize">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {moodData.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📊</p>
          <p>Start logging your mood to see insights here</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Line Chart */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Mood Score Over Time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tick={{ fill: '#6b7280' }} />
                <YAxis domain={[1, 10]} stroke="#9ca3af" fontSize={11} tick={{ fill: '#6b7280' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2.5} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Average by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" domain={[0, 10]} stroke="#9ca3af" fontSize={11} />
                <YAxis dataKey="category" type="category" stroke="#9ca3af" fontSize={10} width={90} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="avg" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={moodCategories[entry.category]?.color || '#6B7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Chart */}
          {radarData.length >= 3 && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">Wellness Radar</h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 9, fill: '#9ca3af' }} />
                  <Radar name="Wellness" dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Triggers & Activities */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-4">Patterns Detected</h3>
            <div className="grid grid-cols-2 gap-4">
              {topTriggers.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">🔴 Top Triggers</p>
                  {topTriggers.map(([t, c]) => (
                    <div key={t} className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-600 truncate pr-1">{t}</span>
                      <span className="text-red-500 font-medium">{c}×</span>
                    </div>
                  ))}
                </div>
              )}
              {topActivities.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">🟢 Top Activities</p>
                  {topActivities.map(([a, c]) => (
                    <div key={a} className="flex justify-between text-xs mb-1.5">
                      <span className="text-gray-600 truncate pr-1">{a}</span>
                      <span className="text-emerald-500 font-medium">{c}×</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

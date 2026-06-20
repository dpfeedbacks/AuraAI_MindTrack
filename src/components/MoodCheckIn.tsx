import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { getMoodCategoriesForUserType, WellnessAI, getMoodColor, getMoodLabel } from '../lib/wellness'
import { UserProfile } from '../lib/types'

interface MoodCheckInProps {
  userId: string
  profile: UserProfile | null
  onUpdateXP: (xp: number) => Promise<{ newLevel: number; levelsGained: number; earnedBadges: string[] }>
  onUpdateStreak: () => Promise<number>
}

export default function MoodCheckIn({ userId, profile, onUpdateXP, onUpdateStreak }: MoodCheckInProps) {
  const [category, setCategory] = useState('')
  const [score, setScore] = useState(5)
  const [notes, setNotes] = useState('')
  const [activities, setActivities] = useState<string[]>([])
  const [triggers, setTriggers] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<{
    message: string
    suggestions: string[]
    story: { title: string; message: string; tip: string } | null
    xp: number
    streak: number
    levelsGained: number
    earnedBadges: string[]
  } | null>(null)

  const moodCategories = getMoodCategoriesForUserType(profile?.user_type || 'general')
  const categoryInfo = category ? moodCategories[category] : null

  const activityOptions = ['Exercise', 'Meditation', 'Socializing', 'Study/Work', 'Hobbies', 'Rest', 'Nature', 'Learning', 'Reading', 'Music']
  const triggerOptions = ['Exam pressure', 'Work stress', 'Relationships', 'Sleep', 'Health', 'Finances', 'Peer comparison', 'Social media', 'Parent expectations', 'Uncertainty']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category) return

    try {
      await supabase.from('moods').insert([{
        user_id: userId,
        mood_category: category,
        mood_score: score,
        notes: notes || null,
        activities,
        triggers,
      }])

      const streak = await onUpdateStreak()

      let baseXP = 15
      if (notes.length > 50) baseXP += 10
      if (activities.length > 0) baseXP += 5
      if (notes.length > 150) baseXP += 5

      const { levelsGained, earnedBadges } = await onUpdateXP(baseXP)

      const suggestions = WellnessAI.getPersonalizedSuggestions(
        category, score,
        profile?.user_type || 'general',
        profile?.exam_type || ''
      )
      const story = WellnessAI.getEmotionalStory(category, score)

      setResult({ message: '', suggestions, story, xp: baseXP, streak, levelsGained, earnedBadges })
      setSubmitted(true)
    } catch (err) {
      console.error('Error saving mood:', err)
    }
  }

  const handleReset = () => {
    setCategory('')
    setScore(5)
    setNotes('')
    setActivities([])
    setTriggers([])
    setResult(null)
    setSubmitted(false)
  }

  if (submitted && result) {
    return (
      <div className="space-y-5">
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow"
              style={{ backgroundColor: getMoodColor(score) }}
            >
              {score}
            </div>
            <div>
              <p className="font-bold text-gray-800 text-lg">Mood Logged! ✅</p>
              <p className="text-gray-600 text-sm">{category} • {getMoodLabel(score)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-medium">+{result.xp} XP</span>
            <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-medium">{result.streak} day streak 🔥</span>
            {result.levelsGained > 0 && <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-medium">🎉 Level Up!</span>}
            {result.earnedBadges.map(b => <span key={b} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full font-medium">🏅 {b}</span>)}
          </div>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-5">
          <h4 className="font-semibold text-blue-800 mb-3">
            💡 Personalised Support
            {profile?.exam_type && <span className="text-blue-600 text-xs font-normal ml-2">for {profile.exam_type} aspirants</span>}
          </h4>
          <ul className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="text-blue-700 text-sm flex items-start gap-2">
                <span className="text-blue-400 mt-0.5">→</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {result.story && (
          <div className="bg-purple-50 rounded-xl p-5">
            <h4 className="font-semibold text-purple-800 mb-2">📖 {result.story.title}</h4>
            <p className="text-purple-700 text-sm mb-3">{result.story.message}</p>
            <div className="bg-white rounded-lg px-4 py-2">
              <p className="text-purple-600 text-sm italic"><strong>Try this now:</strong> {result.story.tip}</p>
            </div>
          </div>
        )}

        <button onClick={handleReset} className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium transition-colors">
          ↩ Log Another Mood
        </button>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">How are you feeling right now?</h2>
      <p className="text-gray-500 text-sm mb-6">
        {profile?.exam_type
          ? `Tracking your wellness during ${profile.exam_type} preparation`
          : 'Track your mood across key wellness dimensions'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Grid */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Select Mood Category</label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {Object.entries(moodCategories).map(([key, info]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${category === key ? 'text-white' : 'bg-white border-gray-200 hover:border-gray-300'}`}
                style={category === key ? { backgroundColor: info.color, borderColor: info.color } : {}}
              >
                <div className="text-xl mb-1">{info.emoji}</div>
                <div className="font-medium text-xs leading-tight">{key}</div>
              </button>
            ))}
          </div>

          {categoryInfo && (
            <div className="mt-3 p-3 rounded-xl bg-gray-50" style={{ borderLeft: `4px solid ${categoryInfo.color}` }}>
              <p className="text-sm text-gray-600">{categoryInfo.description}</p>
              <p className="text-xs text-gray-400 mt-1">Suggested: {categoryInfo.activities.slice(0, 2).join(' • ')}</p>
            </div>
          )}
        </div>

        {/* Score Slider */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Intensity: <span className="font-bold">{getMoodLabel(score)} ({score}/10)</span>
          </label>
          <input
            type="range" min={1} max={10} value={score}
            onChange={e => setScore(parseInt(e.target.value))}
            className="w-full h-3 rounded-lg appearance-none cursor-pointer"
            style={{ accentColor: getMoodColor(score) }}
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>Very Low (1)</span><span>Outstanding (10)</span>
          </div>
          <div className="flex justify-center mt-3">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg transition-all"
              style={{ backgroundColor: getMoodColor(score) }}
            >
              {score}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What's on your mind?
            <span className="text-gray-400 font-normal ml-2">(optional — more detail = more XP)</span>
          </label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder={categoryInfo?.questions[0] || 'Describe your current state, what triggered this mood, or how you feel...'}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm"
          />
          {notes.length > 0 && (
            <p className="text-xs text-gray-400 mt-1">{notes.length} chars {notes.length > 150 ? '— bonus XP earned!' : notes.length > 50 ? '— bonus XP unlocked' : '— 50+ chars for bonus XP'}</p>
          )}
        </div>

        {/* Activities & Triggers */}
        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Activities today</label>
            <div className="flex flex-wrap gap-2">
              {activityOptions.map(opt => (
                <button
                  key={opt} type="button"
                  onClick={() => setActivities(prev => prev.includes(opt) ? prev.filter(a => a !== opt) : [...prev, opt])}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${activities.includes(opt) ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stress triggers</label>
            <div className="flex flex-wrap gap-2">
              {triggerOptions.map(opt => (
                <button
                  key={opt} type="button"
                  onClick={() => setTriggers(prev => prev.includes(opt) ? prev.filter(t => t !== opt) : [...prev, opt])}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${triggers.includes(opt) ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!category}
          className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {category ? `Log ${category} Mood →` : 'Select a category to log mood'}
        </button>
      </form>
    </div>
  )
}

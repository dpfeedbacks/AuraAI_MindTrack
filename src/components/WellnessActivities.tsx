import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { WELLNESS_ACTIVITIES } from '../lib/wellness'
import { WellnessActivity } from '../lib/types'
import { format } from 'date-fns'

interface WellnessActivitiesProps {
  userId: string
  onUpdateXP: (xp: number) => Promise<{ newLevel: number; levelsGained: number; earnedBadges: string[] }>
}

export default function WellnessActivities({ userId, onUpdateXP }: WellnessActivitiesProps) {
  const [selectedActivity, setSelectedActivity] = useState('')
  const [duration, setDuration] = useState(15)
  const [result, setResult] = useState<string | null>(null)
  const [recentActivities, setRecentActivities] = useState<WellnessActivity[]>([])

  useEffect(() => {
    loadRecentActivities()
  }, [userId])

  const loadRecentActivities = async () => {
    try {
      const { data } = await supabase
        .from('wellness_activities')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)
      setRecentActivities(data || [])
    } catch (err) {
      console.error('Error loading activities:', err)
    }
  }

  const handleComplete = async () => {
    if (!selectedActivity) return

    const activity = WELLNESS_ACTIVITIES[selectedActivity]
    if (!activity) return

    try {
      await supabase.from('wellness_activities').insert([{
        user_id: userId,
        activity_type: selectedActivity,
        duration_minutes: duration,
        completed: true,
      }])

      let xp = activity.xp
      if (duration >= 30) xp += 10

      const { levelsGained } = await onUpdateXP(xp)

      setResult(
        `Completed ${activity.icon} ${activity.name} for ${duration} minutes! +${xp} XP${levelsGained > 0 ? ' | Level Up!' : ''}`
      )
      loadRecentActivities()
    } catch (err) {
      console.error('Error completing activity:', err)
      setResult('Error completing activity')
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Wellness Activities</h2>
      <p className="text-gray-600 mb-6">Complete activities to earn XP and improve your wellness</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {Object.entries(WELLNESS_ACTIVITIES).map(([key, activity]) => (
          <button
            key={key}
            onClick={() => {
              setSelectedActivity(key)
              setDuration(activity.duration_options[1] || activity.duration_options[0])
            }}
            className={`p-4 rounded-xl text-center transition-all card-hover ${
              selectedActivity === key ? 'ring-2 ring-primary-500 bg-primary-50' : 'bg-white'
            }`}
          >
            <div className="text-3xl mb-2">{activity.icon}</div>
            <div className="font-medium text-gray-800 text-sm">{activity.name}</div>
            <div className="text-primary-600 text-xs mt-1">+{activity.xp} XP</div>
          </button>
        ))}
      </div>

      {selectedActivity && WELLNESS_ACTIVITIES[selectedActivity] && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                {WELLNESS_ACTIVITIES[selectedActivity].duration_options.map((d) => (
                  <option key={d} value={d}>{d} min</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleComplete}
              className="gradient-primary text-white font-semibold py-2 px-6 rounded-lg hover:opacity-90"
            >
              Complete Activity
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg mb-6">
          <p className="text-green-700">{result}</p>
        </div>
      )}

      <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activities</h3>
      {recentActivities.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No activities completed yet. Start your wellness journey!</p>
      ) : (
        <div className="space-y-2">
          {recentActivities.map((activity) => {
            const info = WELLNESS_ACTIVITIES[activity.activity_type] || { name: activity.activity_type, icon: '✨' }
            return (
              <div key={activity.id} className="flex items-center gap-4 p-3 bg-white rounded-lg">
                <span className="text-2xl">{info.icon}</span>
                <span className="font-medium text-gray-800 flex-1">{info.name}</span>
                <span className="text-gray-500 text-sm">{activity.duration_minutes} min</span>
                <span className="text-gray-400 text-xs">
                  {format(new Date(activity.created_at), 'MMM d, HH:mm')}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

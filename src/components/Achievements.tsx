import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Achievement, UserProgress } from '../lib/types'

interface AchievementsProps {
  userId: string
  progress: UserProgress | null
}

export default function Achievements({ progress }: AchievementsProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAchievements()
  }, [])

  const loadAchievements = async () => {
    try {
      const { data } = await supabase.from('achievements').select('*').order('points', { ascending: true })
      setAchievements(data || [])
    } catch (err) {
      console.error('Error loading achievements:', err)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
      </div>
    )
  }

  const earnedBadges = progress?.badges || []

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Achievements & Badges</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <span className="block text-3xl font-bold text-primary-600">{progress?.total_points || 0}</span>
          <span className="text-gray-500 text-sm">Total Points</span>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <span className="block text-3xl font-bold text-primary-600">{progress?.longest_streak || 0}</span>
          <span className="text-gray-500 text-sm">Longest Streak</span>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <span className="block text-3xl font-bold text-primary-600">{earnedBadges.length}</span>
          <span className="text-gray-500 text-sm">Badges Earned</span>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <span className="block text-3xl font-bold text-primary-600">{progress?.level || 1}</span>
          <span className="text-gray-500 text-sm">Current Level</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {achievements.map((achievement) => {
          const earned = earnedBadges.includes(achievement.badge_id)
          return (
            <div
              key={achievement.id}
              className={`rounded-xl p-4 text-center transition-all ${
                earned ? 'bg-gradient-to-br from-yellow-50 to-amber-100 border border-yellow-200' : 'bg-gray-50'
              }`}
            >
              <div className={`text-4xl mb-2 ${earned ? '' : 'opacity-30'}`}>{achievement.icon}</div>
              <h3 className="font-semibold text-gray-800">{achievement.name}</h3>
              <p className="text-gray-600 text-xs mt-1">{achievement.description}</p>
              <p className="text-primary-600 text-sm mt-2">{achievement.points} pts</p>
              {earned ? (
                <span className="inline-block mt-2 text-green-600 text-sm font-medium">✓ Earned</span>
              ) : (
                <span className="inline-block mt-2 text-gray-400 text-sm">🔒 Locked</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

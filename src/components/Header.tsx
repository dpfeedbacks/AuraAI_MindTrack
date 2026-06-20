import { UserProgress, UserProfile } from '../lib/types'
import { getExamDaysRemaining, EXAM_TYPES } from '../lib/wellness'

interface HeaderProps {
  progress: UserProgress | null
  profile: UserProfile | null
}

export default function Header({ progress, profile }: HeaderProps) {
  const daysRemaining = getExamDaysRemaining(profile?.exam_date || null)
  const examInfo = profile?.exam_type ? EXAM_TYPES[profile.exam_type] : null

  const xpInLevel = (progress?.xp || 0) - ((progress?.level || 1) - 1) * 100
  const xpForLevel = (progress?.level || 1) * 100 - ((progress?.level || 1) - 1) * 100
  const xpPct = Math.min((xpInLevel / xpForLevel) * 100, 100)

  return (
    <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-5 shadow-xl">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">🧠</div>
          <div>
            <h1 className="text-xl font-bold text-white">MindTrack</h1>
            <p className="text-slate-400 text-xs">
              {profile?.display_name ? `${profile.display_name} • ` : ''}
              {examInfo ? `${examInfo.icon} ${profile?.exam_type} Aspirant` : profile?.user_type ? profile.user_type.charAt(0).toUpperCase() + profile.user_type.slice(1) : 'Wellness Dashboard'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Lv.', value: progress?.level || 1, icon: '⭐', color: 'text-yellow-400' },
            { label: 'Streak', value: `${progress?.current_streak || 0}`, icon: '🔥', color: 'text-orange-400' },
            { label: 'XP', value: progress?.xp || 0, icon: '💎', color: 'text-blue-400' },
            ...(daysRemaining !== null ? [{ label: 'Days Left', value: daysRemaining, icon: examInfo?.icon || '📅', color: 'text-emerald-400' }] : []),
          ].map(s => (
            <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 text-center min-w-[72px]">
              <span className="block text-lg">{s.icon}</span>
              <span className={`block text-base font-bold ${s.color}`}>{s.value}</span>
              <span className="block text-slate-400 text-xs">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* XP progress bar */}
      <div className="mt-3">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Level {progress?.level || 1}</span>
          <span>{progress?.xp || 0} / {((progress?.level || 1)) * 100} XP</span>
        </div>
        <div className="bg-white/10 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-1000"
            style={{ width: `${xpPct}%` }}
          />
        </div>
      </div>
    </div>
  )
}

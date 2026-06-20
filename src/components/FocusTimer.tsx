import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { MINDFULNESS_EXERCISES } from '../lib/wellness'
import { UserProfile } from '../lib/types'

interface FocusTimerProps {
  userId: string
  profile: UserProfile | null
  onUpdateXP: (xp: number) => Promise<{ newLevel: number; levelsGained: number; earnedBadges: string[] }>
}

type TimerMode = 'pomodoro' | 'short_break' | 'long_break'
type TimerState = 'idle' | 'running' | 'paused' | 'done'

const MODE_CONFIG: Record<TimerMode, { label: string; icon: string; minutes: number; color: string }> = {
  pomodoro: { label: 'Focus Session', icon: '🍅', minutes: 25, color: 'from-red-500 to-orange-500' },
  short_break: { label: 'Short Break', icon: '☕', minutes: 5, color: 'from-emerald-500 to-teal-500' },
  long_break: { label: 'Long Break', icon: '🌿', minutes: 15, color: 'from-blue-500 to-indigo-500' },
}

const EXAM_SUBJECTS: Record<string, string[]> = {
  NEET: ['Physics', 'Chemistry', 'Biology', 'Botany', 'Zoology', 'Organic Chem', 'Mock Test'],
  JEE: ['Mathematics', 'Physics', 'Chemistry', 'Calculus', 'Mechanics', 'Electro', 'Mock Test'],
  UPSC: ['History', 'Geography', 'Polity', 'Economy', 'Current Affairs', 'Science & Tech', 'Essay', 'Optionals'],
  CAT: ['VARC', 'DILR', 'Quantitative', 'Logical Reasoning', 'Mock Test', 'Error Analysis'],
  GATE: ['Core Subject', 'Engineering Math', 'General Aptitude', 'Numerical Analysis', 'Mock Test'],
  DEFAULT: ['Study Session', 'Revision', 'Practice Test', 'Reading', 'Problem Solving'],
}

const BREAK_ACTIVITIES = [
  { icon: '🌬️', label: 'Deep Breathing', tip: 'Try 4-7-8 breathing: inhale 4 counts, hold 7, exhale 8' },
  { icon: '💦', label: 'Hydrate', tip: 'Drink a full glass of water — dehydration kills focus' },
  { icon: '🚶', label: 'Walk Around', tip: 'Even 2 minutes of walking boosts blood flow to the brain' },
  { icon: '👁️', label: 'Eye Rest', tip: 'Look at something 20 feet away for 20 seconds (20-20-20 rule)' },
  { icon: '🤸', label: 'Stretch', tip: 'Roll your shoulders and neck to release study tension' },
]

export default function FocusTimer({ userId, profile, onUpdateXP }: FocusTimerProps) {
  const [mode, setMode] = useState<TimerMode>('pomodoro')
  const [state, setState] = useState<TimerState>('idle')
  const [secondsLeft, setSecondsLeft] = useState(MODE_CONFIG.pomodoro.minutes * 60)
  const [subject, setSubject] = useState('')
  const [moodBefore, setMoodBefore] = useState(5)
  const [distractions, setDistractions] = useState(0)
  const [sessionsToday, setSessionsToday] = useState(0)
  const [totalFocusMin, setTotalFocusMin] = useState(0)
  const [completedSession, setCompletedSession] = useState<{ minutes: number; subject: string } | null>(null)
  const [activeExercise, setActiveExercise] = useState<typeof MINDFULNESS_EXERCISES[0] | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const sessionStartRef = useRef<number | null>(null)

  const subjects = EXAM_SUBJECTS[profile?.exam_type || 'DEFAULT'] || EXAM_SUBJECTS.DEFAULT

  useEffect(() => {
    loadTodayStats()
  }, [userId])

  useEffect(() => {
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60)
    setState('idle')
  }, [mode])

  useEffect(() => {
    if (state === 'running') {
      sessionStartRef.current = Date.now()
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!)
            handleTimerComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current!)
    }
    return () => clearInterval(intervalRef.current!)
  }, [state])

  const loadTodayStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const { data } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', today)
        .eq('completed', true)
      setSessionsToday(data?.length || 0)
      setTotalFocusMin(data?.reduce((a, b) => a + b.duration_minutes, 0) || 0)
    } catch (err) {
      console.error('Error loading stats:', err)
    }
  }

  const handleTimerComplete = async () => {
    setState('done')

    if (mode === 'pomodoro') {
      const minutes = MODE_CONFIG.pomodoro.minutes

      try {
        await supabase.from('study_sessions').insert([{
          user_id: userId,
          subject: subject || 'Study Session',
          duration_minutes: minutes,
          completed: true,
          mood_before: moodBefore,
          distractions,
        }])

        const xp = 40 + (distractions === 0 ? 15 : 0)
        await onUpdateXP(xp)
        setCompletedSession({ minutes, subject: subject || 'Study Session' })
        loadTodayStats()
        setDistractions(0)
      } catch (err) {
        console.error('Error saving session:', err)
      }
    }
  }

  const start = () => setState('running')
  const pause = () => setState('paused')
  const resume = () => setState('running')
  const reset = () => {
    setState('idle')
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60)
    setCompletedSession(null)
  }

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const totalSeconds = MODE_CONFIG[mode].minutes * 60
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Focus Timer</h2>
      <p className="text-gray-500 text-sm mb-6">Pomodoro-powered study sessions with wellness breaks</p>

      {/* Today Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-emerald-600">{sessionsToday}</div>
          <div className="text-xs text-gray-500">Sessions Today</div>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-blue-600">{Math.round(totalFocusMin / 60 * 10) / 10}h</div>
          <div className="text-xs text-gray-500">Focus Time</div>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm border border-gray-100">
          <div className="text-2xl font-bold text-purple-600">{sessionsToday >= 4 ? '🏆' : sessionsToday >= 2 ? '⚡' : '🌱'}</div>
          <div className="text-xs text-gray-500">{sessionsToday >= 4 ? 'Flow State' : sessionsToday >= 2 ? 'Building' : 'Starting'}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Timer */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          {/* Mode selector */}
          <div className="flex gap-2 mb-6">
            {(Object.keys(MODE_CONFIG) as TimerMode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${mode === m ? `bg-gradient-to-r ${MODE_CONFIG[m].color} text-white` : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {MODE_CONFIG[m].icon} {m === 'pomodoro' ? 'Focus' : m === 'short_break' ? 'Short' : 'Long'}
              </button>
            ))}
          </div>

          {/* Circular timer */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="6" />
              <circle
                cx="50" cy="50" r="45" fill="none"
                stroke={mode === 'pomodoro' ? '#EF4444' : mode === 'short_break' ? '#10B981' : '#3B82F6'}
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-bold text-gray-800">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
              <div className="text-xs text-gray-500 mt-1">{MODE_CONFIG[mode].label}</div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3">
            {state === 'idle' && <button onClick={start} className={`px-8 py-3 bg-gradient-to-r ${MODE_CONFIG[mode].color} text-white rounded-xl font-semibold hover:opacity-90`}>Start</button>}
            {state === 'running' && <>
              <button onClick={pause} className="px-6 py-3 bg-yellow-500 text-white rounded-xl font-semibold">Pause</button>
              <button onClick={() => setDistractions(d => d + 1)} className="px-4 py-3 bg-red-100 text-red-600 rounded-xl text-sm">📵 Distracted</button>
            </>}
            {state === 'paused' && <>
              <button onClick={resume} className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-semibold">Resume</button>
              <button onClick={reset} className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold">Reset</button>
            </>}
            {state === 'done' && <button onClick={reset} className="px-8 py-3 bg-gray-700 text-white rounded-xl font-semibold">New Session</button>}
          </div>

          {state === 'running' && distractions > 0 && (
            <p className="text-center text-red-500 text-xs mt-3">⚠️ {distractions} distraction{distractions > 1 ? 's' : ''} logged</p>
          )}

          {completedSession && (
            <div className="mt-4 p-3 bg-emerald-50 rounded-lg text-center">
              <p className="text-emerald-700 font-semibold">🎉 Session Complete!</p>
              <p className="text-emerald-600 text-sm">{completedSession.subject} • {completedSession.minutes} min</p>
              {distractions === 0 && <p className="text-emerald-500 text-xs">+15 Bonus XP for zero distractions!</p>}
            </div>
          )}
        </div>

        {/* Session Setup + Break Guidance */}
        <div className="space-y-4">
          {/* Subject selector */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3">Study Subject</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {subjects.map(s => (
                <button
                  key={s}
                  onClick={() => setSubject(s)}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${subject === s ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Or type your own subject..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            />
          </div>

          {/* Mood before */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-2">Mood Before Session: {moodBefore}/10</h3>
            <input
              type="range" min={1} max={10} value={moodBefore}
              onChange={e => setMoodBefore(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Drained</span><span>Energised</span>
            </div>
          </div>

          {/* Break activities */}
          {(mode === 'short_break' || mode === 'long_break') && (
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <h3 className="font-semibold text-gray-800 mb-3">Use your break wisely</h3>
              <div className="space-y-2">
                {BREAK_ACTIVITIES.map(a => (
                  <div key={a.label} className="flex items-start gap-3 p-2 bg-white rounded-lg">
                    <span className="text-xl">{a.icon}</span>
                    <div>
                      <div className="font-medium text-gray-800 text-sm">{a.label}</div>
                      <div className="text-gray-500 text-xs">{a.tip}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mindfulness Quick Access */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <h3 className="font-semibold text-gray-800 mb-3">Quick Mindfulness</h3>
            <div className="flex flex-wrap gap-2">
              {MINDFULNESS_EXERCISES.slice(0, 3).map(ex => (
                <button
                  key={ex.id}
                  onClick={() => setActiveExercise(activeExercise?.id === ex.id ? null : ex)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeExercise?.id === ex.id ? 'bg-blue-500 text-white' : 'bg-white text-blue-700 border border-blue-200'}`}
                >
                  {ex.icon} {ex.name}
                </button>
              ))}
            </div>
            {activeExercise && (
              <div className="mt-3 p-3 bg-white rounded-lg">
                <p className="font-medium text-gray-800 text-sm mb-1">{activeExercise.icon} {activeExercise.name}</p>
                <p className="text-gray-600 text-xs mb-2">{activeExercise.description}</p>
                <ol className="list-decimal list-inside space-y-1">
                  {activeExercise.steps.map((s, i) => <li key={i} className="text-xs text-gray-700">{s}</li>)}
                </ol>
                <p className="text-emerald-600 text-xs mt-2 font-medium">{activeExercise.benefit}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

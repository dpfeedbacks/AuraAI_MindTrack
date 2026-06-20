import { useState } from 'react'
import { EXAM_TYPES } from '../lib/wellness'
import { UserProfile } from '../lib/types'

interface WelcomeProps {
  onLogin: (username: string, profile: Partial<UserProfile>) => void
}

type Step = 'login' | 'user_type' | 'student_detail' | 'professional_detail' | 'general_detail' | 'exam_detail' | 'goals'

const USER_TYPES = [
  { id: 'student', label: 'Student', icon: '🎓', desc: 'Preparing for board, entrance or competitive exams' },
  { id: 'professional', label: 'Professional', icon: '💼', desc: 'Managing work stress and career challenges' },
  { id: 'general', label: 'General', icon: '🌿', desc: 'Personal wellness, mental health, and life balance' },
  { id: 'athlete', label: 'Athlete', icon: '🏅', desc: 'Performance mindset, training load and recovery' },
  { id: 'parent', label: 'Parent', icon: '👨‍👧', desc: 'Parenting stress, family balance and self-care' },
  { id: 'creative', label: 'Creative', icon: '🎨', desc: 'Creative blocks, inspiration and artistic wellbeing' },
]

export default function Welcome({ onLogin }: WelcomeProps) {
  const [step, setStep] = useState<Step>('login')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [userType, setUserType] = useState('')
  const [examType, setExamType] = useState('')
  const [examDate, setExamDate] = useState('')
  const [studyHours, setStudyHours] = useState(6)
  const [subjects, setSubjects] = useState<string[]>([])
  const [goals, setGoals] = useState<string[]>([])
  const [profession, setProfession] = useState('')

  const goalOptions: Record<string, string[]> = {
    student: ['Reduce exam anxiety', 'Improve study focus', 'Prevent burnout', 'Better sleep schedule', 'Build confidence', 'Manage time better'],
    professional: ['Reduce work stress', 'Improve work-life balance', 'Boost productivity', 'Better sleep', 'Combat burnout', 'Build resilience'],
    general: ['Improve mental wellbeing', 'Build healthier habits', 'Reduce anxiety', 'Better sleep', 'Increase motivation', 'Emotional regulation'],
    athlete: ['Mental performance', 'Recovery mindset', 'Reduce performance anxiety', 'Build mental resilience', 'Motivation maintenance'],
    parent: ['Reduce parenting stress', 'Better self-care', 'Work-family balance', 'Emotional regulation', 'Quality time practices'],
    creative: ['Overcome creative blocks', 'Manage creative burnout', 'Build consistent habits', 'Grow confidence', 'Manage rejection'],
  }

  const toggleGoal = (g: string) => {
    setGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])
  }

  const handleLoginNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (username.trim().length >= 2) setStep('user_type')
  }

  const handleUserTypeSelect = (type: string) => {
    setUserType(type)
    if (type === 'student') setStep('student_detail')
    else if (type === 'professional') setStep('professional_detail')
    else setStep('general_detail')
  }

  const handleFinish = () => {
    const profile: Partial<UserProfile> = {
      display_name: displayName || username,
      user_type: userType as UserProfile['user_type'],
      exam_type: examType || null,
      exam_date: examDate || null,
      study_hours_per_day: studyHours,
      goals,
      subjects,
      onboarding_completed: true,
    }
    onLogin(username.trim(), profile)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🧠</div>
          <h1 className="text-3xl font-bold text-white">MindTrack</h1>
          <p className="text-emerald-400 mt-1">Your AI-Powered Mental Wellness Companion</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
          {/* Step: Login */}
          {step === 'login' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Welcome 👋</h2>
              <p className="text-slate-300 mb-6 text-sm">Built for students, professionals, and everyone seeking better mental wellbeing. No signup required — just enter a username.</p>

              <div className="grid grid-cols-3 gap-3 mb-8">
                {['🎓 Exam Prep', '💼 Work Stress', '🧘 Daily Wellness', '🔥 Burnout Prevention', '🤖 AI Companion', '🏆 Gamification'].map(f => (
                  <div key={f} className="bg-white/10 rounded-xl p-3 text-center text-white text-xs">{f}</div>
                ))}
              </div>

              <form onSubmit={handleLoginNext} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Choose a username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="e.g. aspirant_2026, alex_jee..."
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    minLength={2}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Your display name (optional)</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="What should we call you?"
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
                <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity">
                  Continue →
                </button>
              </form>
            </div>
          )}

          {/* Step: User Type */}
          {step === 'user_type' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Who are you? 🌟</h2>
              <p className="text-slate-300 mb-6 text-sm">Your AI companion and wellness categories will be personalised based on your situation.</p>
              <div className="grid grid-cols-2 gap-3">
                {USER_TYPES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleUserTypeSelect(t.id)}
                    className="p-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-left transition-all group"
                  >
                    <div className="text-2xl mb-1">{t.icon}</div>
                    <div className="font-semibold text-white text-sm">{t.label}</div>
                    <div className="text-slate-400 text-xs mt-1">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step: Student Detail */}
          {step === 'student_detail' && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-2">Your Exam Journey 🎓</h2>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Which exam are you preparing for?</label>
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                  {Object.entries(EXAM_TYPES).map(([key, exam]) => (
                    <button
                      key={key}
                      onClick={() => { setExamType(key); setSubjects(exam.subjects.slice(0, 3)) }}
                      className={`p-3 rounded-xl border text-left transition-all text-sm ${examType === key ? 'border-emerald-400 bg-emerald-500/20 text-white' : 'border-white/20 bg-white/5 text-slate-300 hover:bg-white/10'}`}
                    >
                      <span className="mr-2">{exam.icon}</span>
                      <span className="font-medium">{exam.name}</span>
                      <div className="text-xs text-slate-400 mt-0.5 truncate">{exam.fullName}</div>
                    </button>
                  ))}
                </div>
              </div>

              {examType && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Target exam date (optional)</label>
                    <input
                      type="date"
                      value={examDate}
                      onChange={e => setExamDate(e.target.value)}
                      className="w-full px-4 py-2 bg-white/10 border border-white/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Daily study hours</label>
                    <input type="range" min={2} max={16} value={studyHours} onChange={e => setStudyHours(parseInt(e.target.value))} className="w-full" />
                    <div className="text-emerald-400 text-sm text-center mt-1">{studyHours} hours/day</div>
                  </div>
                </>
              )}

              <div className="flex gap-3">
                <button onClick={() => setStep('user_type')} className="flex-1 bg-white/10 text-white py-3 rounded-xl hover:bg-white/20">← Back</button>
                <button onClick={() => setStep('goals')} className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl hover:opacity-90">Continue →</button>
              </div>
            </div>
          )}

          {/* Step: Professional Detail */}
          {step === 'professional_detail' && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-2">Your Professional Context 💼</h2>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Your field/role (optional)</label>
                <input
                  type="text"
                  value={profession}
                  onChange={e => setProfession(e.target.value)}
                  placeholder="e.g. Software engineer, Doctor, Teacher..."
                  className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep('user_type')} className="flex-1 bg-white/10 text-white py-3 rounded-xl hover:bg-white/20">← Back</button>
                <button onClick={() => setStep('goals')} className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl hover:opacity-90">Continue →</button>
              </div>
            </div>
          )}

          {/* Step: General Detail */}
          {step === 'general_detail' && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-2">Tell us about yourself 🌿</h2>
              <p className="text-slate-300 text-sm">This helps us personalise your experience. All data stays private.</p>
              <div className="flex gap-3">
                <button onClick={() => setStep('user_type')} className="flex-1 bg-white/10 text-white py-3 rounded-xl hover:bg-white/20">← Back</button>
                <button onClick={() => setStep('goals')} className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl hover:opacity-90">Continue →</button>
              </div>
            </div>
          )}

          {/* Step: Goals */}
          {step === 'goals' && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-2">What are your wellness goals? 🎯</h2>
              <p className="text-slate-300 text-sm">Select all that apply — your AI companion will prioritise these.</p>
              <div className="flex flex-wrap gap-2">
                {(goalOptions[userType] || goalOptions.general).map(g => (
                  <button
                    key={g}
                    onClick={() => toggleGoal(g)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${goals.includes(g) ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="bg-white/10 rounded-xl p-4 text-sm text-slate-300">
                <p className="font-medium text-white mb-1">✅ You're all set!</p>
                <p>Your personalised wellness dashboard will include AI-powered suggestions, exam-specific support, and gamified progress tracking.</p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(userType === 'student' ? 'student_detail' : userType === 'professional' ? 'professional_detail' : 'general_detail')} className="flex-1 bg-white/10 text-white py-3 rounded-xl hover:bg-white/20">← Back</button>
                <button onClick={handleFinish} className="flex-2 flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl hover:opacity-90 font-semibold">
                  Launch My Dashboard 🚀
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

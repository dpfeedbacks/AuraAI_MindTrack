import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { WellnessAI, MINDFULNESS_EXERCISES } from '../lib/wellness'
import { UserProfile, BurnoutScore } from '../lib/types'

interface BurnoutDetectorProps {
  userId: string
  profile: UserProfile | null
}

const LEVEL_CONFIG = {
  low: { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Healthy', icon: '✅', barColor: 'bg-emerald-400', description: 'You are managing well. Keep up your current wellness practices.' },
  moderate: { color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', label: 'Watch Out', icon: '⚠️', barColor: 'bg-yellow-400', description: 'Early burnout signs detected. Time to add more recovery into your routine.' },
  high: { color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', label: 'High Risk', icon: '🔴', barColor: 'bg-orange-400', description: 'Significant burnout risk. Please prioritise rest and recovery this week.' },
  critical: { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'Critical', icon: '🚨', barColor: 'bg-red-500', description: 'You are experiencing burnout. Immediate rest is essential. Please seek support.' },
}

const BURNOUT_SIGNS = [
  { icon: '😶', label: 'Emotional numbness', desc: 'Feeling detached or nothing at all' },
  { icon: '🧠', label: 'Cognitive fog', desc: 'Can\'t concentrate, thoughts feel slow' },
  { icon: '😔', label: 'Loss of enjoyment', desc: 'Things you loved feel meaningless' },
  { icon: '⚡', label: 'Chronic fatigue', desc: 'Tired even after a full night\'s sleep' },
  { icon: '😤', label: 'Irritability', desc: 'Snapping at people over small things' },
  { icon: '🏃', label: 'Avoidance', desc: 'Procrastinating everything, even basics' },
]

export default function BurnoutDetector({ userId, profile }: BurnoutDetectorProps) {
  const [burnout, setBurnout] = useState<BurnoutScore | null>(null)
  const [loading, setLoading] = useState(true)
  const [selfCheck, setSelfCheck] = useState<Record<string, boolean>>({})
  const [selectedExercise, setSelectedExercise] = useState<typeof MINDFULNESS_EXERCISES[0] | null>(null)
  const [activeTab, setActiveTab] = useState<'analysis' | 'self_check' | 'recovery' | 'crisis'>('analysis')

  useEffect(() => {
    loadAndAnalyze()
  }, [userId])

  const loadAndAnalyze = async () => {
    setLoading(true)
    try {
      const { data: moods } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20)

      const { data: sessions } = await supabase
        .from('study_sessions')
        .select('duration_minutes, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)

      const moodList = moods || []
      const score = WellnessAI.calculateBurnoutScore(moodList, sessions || [])
      setBurnout(score)
    } catch (err) {
      console.error('Error analyzing burnout:', err)
    }
    setLoading(false)
  }

  const selfCheckScore = Object.values(selfCheck).filter(Boolean).length

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
        <p className="text-gray-500">Analysing your wellness patterns...</p>
      </div>
    )
  }

  const config = burnout ? LEVEL_CONFIG[burnout.level] : LEVEL_CONFIG.low

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Burnout Detector</h2>
      <p className="text-gray-500 text-sm mb-6">AI-powered burnout risk analysis based on your mood and study patterns</p>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'analysis', label: '📊 AI Analysis' },
          { id: 'self_check', label: '✅ Self Check' },
          { id: 'recovery', label: '🌿 Recovery Plan' },
          { id: 'crisis', label: '🆘 Crisis Support' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === t.id ? 'bg-emerald-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* AI Analysis Tab */}
      {activeTab === 'analysis' && burnout && (
        <div className="space-y-6">
          {/* Score card */}
          <div className={`${config.bg} border ${config.border} rounded-2xl p-6`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{config.icon}</span>
                  <span className={`text-2xl font-bold ${config.color}`}>{config.label}</span>
                </div>
                <p className="text-gray-600 text-sm">{config.description}</p>
              </div>
              <div className="text-right">
                <div className={`text-4xl font-bold ${config.color}`}>{burnout.score}</div>
                <div className="text-gray-400 text-xs">/ 10</div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="bg-white/60 rounded-full h-3 overflow-hidden">
              <div className={`h-full ${config.barColor} rounded-full transition-all duration-1000`} style={{ width: `${burnout.score * 10}%` }} />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Healthy (0)</span><span>Critical (10)</span>
            </div>
          </div>

          {/* Factors */}
          {burnout.factors.length > 0 && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-3">Contributing Factors Detected</h3>
              <div className="space-y-2">
                {burnout.factors.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <span className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0"></span>
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3">AI Recommendations</h3>
            <div className="space-y-2">
              {burnout.recommendations.map((r, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-700 p-2 bg-emerald-50 rounded-lg">
                  <span className="text-emerald-600 mt-0.5">→</span>
                  {r}
                </div>
              ))}
            </div>
          </div>

          {/* Exam context */}
          {profile?.exam_type && burnout.level !== 'low' && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="font-semibold text-blue-800 mb-1">Note for {profile.exam_type} aspirants</p>
              <p className="text-blue-700 text-sm">Burnout is one of the biggest reasons students underperform despite strong preparation. Protecting your mental health IS exam strategy — not a luxury. Top rankers all built rest into their schedules.</p>
            </div>
          )}

          <button onClick={loadAndAnalyze} className="w-full py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200">
            ↻ Refresh Analysis
          </button>
        </div>
      )}

      {/* Self Check Tab */}
      {activeTab === 'self_check' && (
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">Check any signs you have been experiencing in the last 2 weeks:</p>

          <div className="grid md:grid-cols-2 gap-3">
            {BURNOUT_SIGNS.map(sign => (
              <button
                key={sign.label}
                onClick={() => setSelfCheck(prev => ({ ...prev, [sign.label]: !prev[sign.label] }))}
                className={`p-4 rounded-xl border-2 text-left transition-all ${selfCheck[sign.label] ? 'border-orange-400 bg-orange-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{sign.icon}</span>
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{sign.label}</div>
                    <div className="text-gray-500 text-xs">{sign.desc}</div>
                  </div>
                  {selfCheck[sign.label] && <span className="ml-auto text-orange-500">✓</span>}
                </div>
              </button>
            ))}
          </div>

          {selfCheckScore > 0 && (
            <div className={`p-4 rounded-xl ${selfCheckScore >= 4 ? 'bg-red-50 border border-red-200' : selfCheckScore >= 2 ? 'bg-yellow-50 border border-yellow-200' : 'bg-emerald-50 border border-emerald-200'}`}>
              <p className={`font-semibold ${selfCheckScore >= 4 ? 'text-red-700' : selfCheckScore >= 2 ? 'text-yellow-700' : 'text-emerald-700'}`}>
                {selfCheckScore >= 4 ? '🚨 You may be experiencing burnout' : selfCheckScore >= 2 ? '⚠️ Early burnout signs present' : '✅ Some stress, but manageable'}
              </p>
              <p className={`text-sm mt-1 ${selfCheckScore >= 4 ? 'text-red-600' : selfCheckScore >= 2 ? 'text-yellow-600' : 'text-emerald-600'}`}>
                {selfCheckScore >= 4
                  ? 'Please prioritise rest and consider talking to someone. Check the Crisis Support tab.'
                  : selfCheckScore >= 2
                  ? 'Time to add recovery practices. See the Recovery Plan tab.'
                  : 'Keep up your wellness practices and monitor closely.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Recovery Plan Tab */}
      {activeTab === 'recovery' && (
        <div className="space-y-5">
          <p className="text-gray-600 text-sm">Evidence-based recovery practices for burnout prevention and recovery:</p>

          <div className="space-y-3">
            {[
              { icon: '😴', title: 'Protect Sleep Above All', desc: 'No studying after 11 PM. Sleep consolidates memory — it IS studying.', urgent: true },
              { icon: '🏃', title: 'Move Your Body Daily', desc: 'Even 20 minutes of walking reduces cortisol by 25% and improves mood.', urgent: true },
              { icon: '📵', title: 'Digital Detox Periods', desc: 'No social media 1 hour before bed. Comparison kills motivation.', urgent: false },
              { icon: '👥', title: 'Human Connection', desc: 'Call or meet someone you care about — isolation amplifies burnout.', urgent: false },
              { icon: '🎨', title: 'One Non-Productive Activity', desc: 'Something purely for joy daily — music, art, cooking, anything.', urgent: false },
              { icon: '🌿', title: 'Nature Time', desc: 'Even 10 minutes near trees or green space resets your nervous system.', urgent: false },
            ].map(item => (
              <div key={item.title} className={`flex items-start gap-4 p-4 rounded-xl border ${item.urgent ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100'}`}>
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800 text-sm">{item.title}</span>
                    {item.urgent && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Priority</span>}
                  </div>
                  <p className="text-gray-600 text-xs mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h3 className="font-semibold text-gray-800 mb-3">Mindfulness Exercises</h3>
            <div className="space-y-2">
              {MINDFULNESS_EXERCISES.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedExercise(selectedExercise?.id === ex.id ? null : ex)}
                  className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-emerald-300 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{ex.icon}</span>
                    <div className="flex-1">
                      <div className="font-medium text-gray-800 text-sm">{ex.name}</div>
                      <div className="text-gray-500 text-xs">{ex.duration} min • {ex.benefit}</div>
                    </div>
                    <span className="text-gray-400 text-xs">{selectedExercise?.id === ex.id ? '▲' : '▼'}</span>
                  </div>
                  {selectedExercise?.id === ex.id && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <ol className="list-decimal list-inside space-y-1">
                        {ex.steps.map((s, i) => <li key={i} className="text-xs text-gray-700">{s}</li>)}
                      </ol>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Crisis Support Tab */}
      {activeTab === 'crisis' && (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-xl p-5">
            <h3 className="font-bold text-red-700 mb-2">🆘 If you are in crisis right now</h3>
            <p className="text-red-600 text-sm mb-4">You are not alone. These are free, confidential, available 24/7:</p>
            <div className="space-y-3">
              {[
                { name: 'iCall (Tata Institute)', number: '9152987821', desc: 'Professional counseling for students', available: 'Mon–Sat, 8am–10pm' },
                { name: 'Vandrevala Foundation', number: '1860-2662-345', desc: 'Mental health helpline', available: '24/7' },
                { name: 'NIMHANS Helpline', number: '080-46110007', desc: 'National mental health helpline', available: '24/7' },
                { name: 'Snehi India', number: '044-24640050', desc: 'Emotional support helpline', available: 'Mon–Sat, 8am–10pm' },
                { name: 'Emergency Services', number: '112', desc: 'If you or someone is in immediate danger', available: '24/7' },
              ].map(h => (
                <div key={h.name} className="bg-white rounded-lg p-3 border border-red-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{h.name}</p>
                      <p className="text-gray-500 text-xs">{h.desc}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-600 font-bold text-sm">{h.number}</p>
                      <p className="text-gray-400 text-xs">{h.available}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
            <h3 className="font-semibold text-blue-800 mb-3">Immediate grounding technique</h3>
            <p className="text-blue-700 text-sm mb-2">If you feel overwhelmed right now, try this:</p>
            <ol className="list-decimal list-inside space-y-1 text-blue-700 text-sm">
              <li>Put both feet flat on the floor</li>
              <li>Name 5 things you can see right now</li>
              <li>Take 3 slow, deep breaths</li>
              <li>Say your name out loud and where you are</li>
              <li>Reach out to someone you trust</li>
            </ol>
          </div>

          <p className="text-gray-500 text-xs text-center">Seeking help is the strongest thing you can do. You matter. 💙</p>
        </div>
      )}
    </div>
  )
}

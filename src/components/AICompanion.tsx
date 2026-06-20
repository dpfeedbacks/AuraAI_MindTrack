import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { WellnessAI } from '../lib/wellness'
import { ChatMessage, UserProfile, MoodEntry } from '../lib/types'
import { format } from 'date-fns'

interface AICompanionProps {
  userId: string
  profile: UserProfile | null
}

const QUICK_PROMPTS = [
  'I am feeling very stressed right now',
  'I can\'t focus on studying',
  'Give me a study tip',
  'I think I\'m burning out',
  'I can\'t sleep because of exam anxiety',
  'How do I stay motivated?',
  'I need a coping strategy',
  'I\'m feeling overwhelmed',
]

export default function AICompanion({ userId, profile }: AICompanionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadHistory()
    loadRecentMoods()
  }, [userId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadHistory = async () => {
    try {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
        .limit(50)

      if (data && data.length > 0) {
        setMessages(data)
      } else {
        // Initial greeting
        const greeting: ChatMessage = {
          id: 'init',
          user_id: userId,
          role: 'assistant',
          content: `Hi${profile?.display_name ? ` ${profile.display_name}` : ''}! 👋 I'm your personal wellness companion.\n\n${profile?.exam_type ? `I know you're preparing for **${profile.exam_type}** — that's a big goal and I'm here to support you through every step. ` : ''}I'm here to listen, support, and guide you — whether you're stressed, burned out, struggling to focus, or just need someone to talk to.\n\nHow are you feeling right now? 💙`,
          created_at: new Date().toISOString(),
        }
        setMessages([greeting])
      }
    } catch (err) {
      console.error('Error loading chat:', err)
    }
  }

  const loadRecentMoods = async () => {
    try {
      const { data } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)
      setRecentMoods(data || [])
    } catch (err) {
      console.error('Error loading moods:', err)
    }
  }

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText || loading) return

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      user_id: userId,
      role: 'user',
      content: messageText,
      created_at: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Simulate processing delay for realistic feel
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600))

    const response = WellnessAI.generateResponse({
      profile,
      recentMoods,
      conversationHistory: messages,
      currentMessage: messageText,
    })

    const aiMsg: ChatMessage = {
      id: `a_${Date.now()}`,
      user_id: userId,
      role: 'assistant',
      content: response,
      created_at: new Date().toISOString(),
    }

    setMessages(prev => [...prev, aiMsg])
    setLoading(false)

    // Save to DB
    try {
      await supabase.from('chat_messages').insert([
        { user_id: userId, role: 'user', content: messageText },
        { user_id: userId, role: 'assistant', content: response },
      ])
    } catch (err) {
      console.error('Error saving chat:', err)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatMessage = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
      .replace(/•/g, '&bull;')
  }

  return (
    <div className="flex flex-col h-[70vh]">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-800">AI Wellness Companion</h2>
        <p className="text-gray-500 text-sm mt-1">
          {profile?.exam_type
            ? `Specialised support for ${profile.exam_type} preparation • Always here • Always empathetic`
            : 'Personalised, empathetic mental wellness support — available anytime'}
        </p>
      </div>

      {/* Crisis Banner */}
      <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-4 flex items-center gap-2 text-xs text-red-700">
        <span>🆘</span>
        <span><strong>In crisis?</strong> Call iCall: 9152987821 | Vandrevala: 1860-2662-345 | Emergency: 112</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-emerald-500 text-white rounded-br-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm shadow-sm'}`}>
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🤖</span>
                  <span className="text-xs font-semibold text-emerald-600">MindTrack AI</span>
                </div>
              )}
              <div
                className="text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
              />
              <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-emerald-100' : 'text-gray-400'}`}>
                {format(new Date(msg.created_at), 'HH:mm')}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">🤖</span>
                <span className="text-xs font-semibold text-emerald-600">MindTrack AI</span>
              </div>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="mb-3 flex flex-wrap gap-2">
        {QUICK_PROMPTS.slice(0, 4).map(p => (
          <button
            key={p}
            onClick={() => sendMessage(p)}
            disabled={loading}
            className="text-xs px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Share what's on your mind... (Enter to send)"
          rows={2}
          disabled={loading}
          className="flex-1 px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-emerald-400 text-sm disabled:opacity-60"
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="px-4 py-2 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-xl hover:opacity-90 disabled:opacity-40 flex items-center gap-1 font-medium text-sm self-end"
        >
          Send ↑
        </button>
      </div>
    </div>
  )
}

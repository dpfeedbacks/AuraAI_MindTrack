import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { JournalEntry } from '../lib/types'
import { format } from 'date-fns'

interface JournalProps {
  userId: string
  onUpdateXP: (xp: number) => Promise<{ newLevel: number; levelsGained: number; earnedBadges: string[] }>
}

export default function Journal({ userId, onUpdateXP }: JournalProps) {
  const [activeTab, setActiveTab] = useState<'new' | 'past'>('new')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [gratitudeList, setGratitudeList] = useState(['', '', ''])
  const [result, setResult] = useState<string | null>(null)
  const [entries, setEntries] = useState<JournalEntry[]>([])

  useEffect(() => {
    loadEntries()
  }, [userId])

  const loadEntries = async () => {
    try {
      const { data } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20)
      setEntries(data || [])
    } catch (err) {
      console.error('Error loading journal:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) {
      setResult('Please write something in your journal')
      return
    }

    const filledGratitude = gratitudeList.filter((g) => g.trim())

    try {
      await supabase.from('journal_entries').insert([{
        user_id: userId,
        title: title || null,
        content,
        gratitude_list: filledGratitude.length > 0 ? filledGratitude : null,
      }])

      let xp = 20 + filledGratitude.length * 5
      const { levelsGained } = await onUpdateXP(xp)

      setResult(`Entry saved! +${xp} XP${levelsGained > 0 ? ' | Level Up!' : ''}`)
      setTitle('')
      setContent('')
      setGratitudeList(['', '', ''])
      loadEntries()
      setActiveTab('past')
    } catch (err) {
      console.error('Error saving journal:', err)
      setResult('Error saving entry')
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Wellness Journal</h2>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('new')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'new' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          New Entry
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'past' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Past Entries
        </button>
      </div>

      {activeTab === 'new' ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title (optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind today?"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Journal Entry</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely about your thoughts, feelings, or experiences..."
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Gratitude List</label>
            <div className="space-y-2">
              {gratitudeList.map((g, i) => (
                <input
                  key={i}
                  type="text"
                  value={g}
                  onChange={(e) => {
                    const newList = [...gratitudeList]
                    newList[i] = e.target.value
                    setGratitudeList(newList)
                  }}
                  placeholder={`Gratitude #${i + 1}...`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="gradient-primary text-white font-semibold py-2 px-6 rounded-lg hover:opacity-90"
          >
            Save Entry
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          {entries.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No journal entries yet. Start writing!</p>
          ) : (
            entries.map((entry) => (
              <div key={entry.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-800">{entry.title || 'Untitled'}</h3>
                  <span className="text-gray-400 text-sm">{format(new Date(entry.created_at), 'MMM d, yyyy')}</span>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  {entry.content.length > 200 ? entry.content.slice(0, 200) + '...' : entry.content}
                </p>
                {entry.gratitude_list && entry.gratitude_list.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {entry.gratitude_list.map((g, i) => (
                      <span key={i} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {result && (
        <div className="mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
          <p className="text-green-700">{result}</p>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { UserProgress } from '../lib/types'

interface ExportDataProps {
  userId: string
  progress: UserProgress | null
}

export default function ExportData({ userId, progress }: ExportDataProps) {
  const [format, setFormat] = useState<'json' | 'csv'>('json')
  const [result, setResult] = useState<string | null>(null)
  const [shareSummary, setShareSummary] = useState<string | null>(null)

  const handleExport = async () => {
    try {
      const [moods, activities, journals, userProgress] = await Promise.all([
        supabase.from('moods').select('*').eq('user_id', userId),
        supabase.from('wellness_activities').select('*').eq('user_id', userId),
        supabase.from('journal_entries').select('*').eq('user_id', userId),
        supabase.from('user_progress').select('*').eq('user_id', userId).single(),
      ])

      const data = {
        export_date: new Date().toISOString(),
        user_stats: userProgress.data || {},
        mood_entries: moods.data || [],
        wellness_activities: activities.data || [],
        journal_entries: journals.data || [],
      }

      let content: string
      let filename: string
      let mimeType: string

      if (format === 'json') {
        content = JSON.stringify(data, null, 2)
        filename = `wellness_export_${new Date().toISOString().split('T')[0]}.json`
        mimeType = 'application/json'
      } else {
        const rows = (moods.data || []).map((m) =>
          `${m.created_at},${m.mood_category},${m.mood_score},${m.notes?.replace(/,/g, ';') || ''}`
        )
        content = ['date,category,score,notes', ...rows].join('\n')
        filename = `wellness_export_${new Date().toISOString().split('T')[0]}.csv`
        mimeType = 'text/csv'
      }

      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)

      setResult(`Exported ${(moods.data || []).length} mood entries successfully!`)
    } catch (err) {
      console.error('Export failed:', err)
      setResult('Export failed. Please try again.')
    }
  }

  const generateShareSummary = async () => {
    try {
      const { data: moods } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', userId)

      const summary = `🎯 My Mental Wellness Journey

Level ${progress?.level || 1} Wellness Tracker
${progress?.current_streak || 0} day streak 🔥
${moods?.length || 0} mood entries logged
${progress?.total_points || 0} XP earned
${progress?.badges?.length || 0} achievements unlocked

#MentalWellness #SelfCare #Growth`

      setShareSummary(summary)
    } catch (err) {
      console.error('Error generating summary:', err)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Export & Share Your Data</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Export Your Data</h3>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'json' | 'csv')}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
            </select>
          </div>

          <button
            onClick={handleExport}
            className="gradient-primary text-white font-semibold py-2 px-6 rounded-lg hover:opacity-90"
          >
            Export Data
          </button>

          {result && (
            <div className="mt-4 p-3 bg-green-50 border-l-4 border-green-500 rounded">
              <p className="text-green-700 text-sm">{result}</p>
            </div>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Share Your Progress</h3>

          <button
            onClick={generateShareSummary}
            className="bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg hover:bg-blue-600"
          >
            Generate Shareable Summary
          </button>

          {shareSummary && (
            <div className="mt-4 bg-gradient-to-br from-green-50 to-teal-50 rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-gray-700 text-sm">{shareSummary}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

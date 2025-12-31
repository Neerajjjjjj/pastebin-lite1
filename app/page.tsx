'use client'

import { useState } from 'react'

export default function HomePage() {
  const [content, setContent] = useState('')
  const [ttlSeconds, setTtlSeconds] = useState<number | ''>('')
  const [maxViews, setMaxViews] = useState<number | ''>('')
  const [loading, setLoading] = useState(false)
  const [pasteUrl, setPasteUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setPasteUrl(null)

    try {
      const body: {
        content: string
        ttl_seconds?: number
        max_views?: number
      } = { content }

      if (ttlSeconds && typeof ttlSeconds === 'number' && ttlSeconds > 0) {
        body.ttl_seconds = ttlSeconds
      }

      if (maxViews && typeof maxViews === 'number' && maxViews > 0) {
        body.max_views = maxViews
      }

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create paste')
      }

      const data = await response.json()
      setPasteUrl(data.url)
      setContent('')
      setTtlSeconds('')
      setMaxViews('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Pastebin Lite</h1>

          {pasteUrl && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded">
              <p className="text-green-800 mb-2">
                <strong>Paste created successfully!</strong>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={pasteUrl}
                  className="flex-1 px-3 py-2 border border-green-300 rounded bg-white text-gray-800 text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(pasteUrl)
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  Copy
                </button>
                <a
                  href={pasteUrl}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  View
                </a>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                Paste Content
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={15}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                placeholder="Enter your text here..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ttlSeconds" className="block text-sm font-medium text-gray-700 mb-2">
                  TTL (seconds, optional)
                </label>
                <input
                  type="number"
                  id="ttlSeconds"
                  value={ttlSeconds}
                  onChange={(e) => setTtlSeconds(e.target.value ? Number(e.target.value) : '')}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Time to live in seconds"
                />
              </div>
              <div>
                <label htmlFor="maxViews" className="block text-sm font-medium text-gray-700 mb-2">
                  Max Views (optional)
                </label>
                <input
                  type="number"
                  id="maxViews"
                  value={maxViews}
                  onChange={(e) => setMaxViews(e.target.value ? Number(e.target.value) : '')}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Maximum number of views"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Paste'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}


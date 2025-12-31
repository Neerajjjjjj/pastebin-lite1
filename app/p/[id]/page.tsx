import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { db } from '@/lib/db'
import { isExpired, formatDate, getRelativeTime } from '@/lib/time'

interface PageProps {
  params: {
    id: string
  }
}

async function getPaste(id: string) {
  try {
    const headersList = await headers()
    const testNowMs = headersList.get('x-test-now-ms')

    const paste = await db.paste.findUnique({
      where: { id },
    })

    if (!paste) {
      return null
    }

    // Check if expired
    if (isExpired(paste.expiresAt, testNowMs)) {
      return null
    }

    // Check if view limit has been reached
    if (paste.maxViews !== null && paste.viewCount >= paste.maxViews) {
      return null
    }

    // Increment view count
    const newViewCount = paste.viewCount + 1
    const updatedPaste = await db.paste.update({
      where: { id },
      data: {
        viewCount: newViewCount,
      },
    })

    return updatedPaste
  } catch (error) {
    console.error('Error fetching paste:', error)
    return null
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

export default async function PastePage({ params }: PageProps) {
  const paste = await getPaste(params.id)

  if (!paste) {
    notFound()
  }

  // Escape content for safe rendering
  const safeContent = escapeHtml(paste.content)

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-4 border-b pb-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Paste</h1>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <span className="font-medium">Created:</span>{' '}
                {formatDate(paste.createdAt)} ({getRelativeTime(paste.createdAt)})
              </p>
              {paste.expiresAt && (
                <p>
                  <span className="font-medium">Expires:</span>{' '}
                  {formatDate(paste.expiresAt)}
                </p>
              )}
              {paste.maxViews !== null && (
                <p>
                  <span className="font-medium">Remaining views:</span>{' '}
                  {Math.max(0, paste.maxViews - paste.viewCount)}
                </p>
              )}
              <p>
                <span className="font-medium">ID:</span> {paste.id}
              </p>
            </div>
          </div>
          <div className="bg-gray-50 rounded p-4 border">
            <pre className="whitespace-pre-wrap break-words font-mono text-sm text-gray-800">
              {safeContent}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}


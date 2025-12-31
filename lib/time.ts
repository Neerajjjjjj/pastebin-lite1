/**
 * Format a date to a human-readable string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/**
 * Get relative time string (e.g., "2 hours ago")
 */
export function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return 'just now'
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
  }

  return formatDate(date)
}

/**
 * Get current time, respecting TEST_MODE and x-test-now-ms header
 */
export function getCurrentTime(testNowMs?: string | null): Date {
  if (process.env.TEST_MODE === '1' && testNowMs) {
    const testTime = parseInt(testNowMs, 10)
    if (!isNaN(testTime)) {
      return new Date(testTime)
    }
  }
  return new Date()
}

/**
 * Check if a date has expired
 */
export function isExpired(expiresAt: Date | null, testNowMs?: string | null): boolean {
  if (!expiresAt) return false
  const now = getCurrentTime(testNowMs)
  return now > expiresAt
}


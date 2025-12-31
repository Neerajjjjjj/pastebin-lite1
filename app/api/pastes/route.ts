import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentTime } from '@/lib/time'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { content, ttl_seconds, max_views } = body

    // Validate content
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Content is required and must be a non-empty string' },
        { status: 400 }
      )
    }

    // Validate ttl_seconds
    if (ttl_seconds !== undefined) {
      if (typeof ttl_seconds !== 'number' || !Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
        return NextResponse.json(
          { error: 'ttl_seconds must be an integer greater than or equal to 1' },
          { status: 400 }
        )
      }
    }

    // Validate max_views
    if (max_views !== undefined) {
      if (typeof max_views !== 'number' || !Number.isInteger(max_views) || max_views < 1) {
        return NextResponse.json(
          { error: 'max_views must be an integer greater than or equal to 1' },
          { status: 400 }
        )
      }
    }

    // Get current time (respecting TEST_MODE)
    const testNowMs = request.headers.get('x-test-now-ms')
    const now = getCurrentTime(testNowMs)

    // Calculate expiration date if ttl_seconds is provided
    let expiresAt: Date | null = null
    if (ttl_seconds !== undefined) {
      expiresAt = new Date(now.getTime() + ttl_seconds * 1000)
    }

    const paste = await db.paste.create({
      data: {
        content,
        expiresAt,
        maxViews: max_views !== undefined ? max_views : null,
        viewCount: 0,
      },
    })

    // Get the base URL
    const url = new URL(request.url)
    const baseUrl = `${url.protocol}//${url.host}`

    return NextResponse.json(
      {
        id: paste.id,
        url: `${baseUrl}/p/${paste.id}`,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating paste:', error)
    return NextResponse.json(
      { error: 'Failed to create paste' },
      { status: 500 }
    )
  }
}


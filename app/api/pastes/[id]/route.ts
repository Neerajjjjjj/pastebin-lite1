import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isExpired } from '@/lib/time'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paste = await db.paste.findUnique({
      where: { id: params.id },
    })

    if (!paste) {
      return NextResponse.json(
        { error: 'Paste not found' },
        { status: 404 }
      )
    }

    // Get test time header if in TEST_MODE
    const testNowMs = request.headers.get('x-test-now-ms')

    // Check if paste has expired
    if (isExpired(paste.expiresAt, testNowMs)) {
      return NextResponse.json(
        { error: 'Paste not found' },
        { status: 404 }
      )
    }

    // Check if view limit has been reached
    if (paste.maxViews !== null && paste.viewCount >= paste.maxViews) {
      return NextResponse.json(
        { error: 'Paste not found' },
        { status: 404 }
      )
    }

    // Increment view count
    const newViewCount = paste.viewCount + 1
    const updatedPaste = await db.paste.update({
      where: { id: params.id },
      data: {
        viewCount: newViewCount,
      },
    })

    // Calculate remaining views (after this view)
    const remainingViews =
      updatedPaste.maxViews !== null
        ? Math.max(0, updatedPaste.maxViews - newViewCount)
        : null

    return NextResponse.json({
      content: updatedPaste.content,
      remaining_views: remainingViews,
      expires_at: updatedPaste.expiresAt?.toISOString() || null,
    })
  } catch (error) {
    console.error('Error fetching paste:', error)
    return NextResponse.json(
      { error: 'Failed to fetch paste' },
      { status: 500 }
    )
  }
}


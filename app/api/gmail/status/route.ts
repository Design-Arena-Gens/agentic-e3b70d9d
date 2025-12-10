import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('gmail_access_token')

    return NextResponse.json({
      connected: !!accessToken
    })
  } catch (error) {
    console.error('Status check error:', error)
    return NextResponse.json({ connected: false })
  }
}

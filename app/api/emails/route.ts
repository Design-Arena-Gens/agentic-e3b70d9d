import { NextResponse } from 'next/server'
import { google } from 'googleapis'
import { cookies } from 'next/headers'

async function getGmailClient() {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get('gmail_access_token')?.value
  const refreshToken = cookieStore.get('gmail_refresh_token')?.value

  if (!accessToken) {
    throw new Error('Not authenticated')
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  })

  return google.gmail({ version: 'v1', auth: oauth2Client })
}

function decodeEmailBody(parts: any[]): string {
  let body = ''

  for (const part of parts) {
    if (part.mimeType === 'text/plain' && part.body?.data) {
      body += Buffer.from(part.body.data, 'base64').toString('utf-8')
    } else if (part.parts) {
      body += decodeEmailBody(part.parts)
    }
  }

  return body
}

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const gmail = await getGmailClient()

    // Fetch unread emails
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: 'is:unread',
      maxResults: 20,
    })

    const messages = response.data.messages || []
    const emails = []

    for (const message of messages) {
      const detail = await gmail.users.messages.get({
        userId: 'me',
        id: message.id!,
        format: 'full',
      })

      const headers = detail.data.payload?.headers || []
      const fromHeader = headers.find((h) => h.name === 'From')
      const subjectHeader = headers.find((h) => h.name === 'Subject')
      const dateHeader = headers.find((h) => h.name === 'Date')

      let body = ''
      if (detail.data.payload?.parts) {
        body = decodeEmailBody(detail.data.payload.parts)
      } else if (detail.data.payload?.body?.data) {
        body = Buffer.from(detail.data.payload.body.data, 'base64').toString('utf-8')
      }

      emails.push({
        id: detail.data.id,
        threadId: detail.data.threadId,
        from: fromHeader?.value || 'Unknown',
        subject: subjectHeader?.value || 'No Subject',
        snippet: detail.data.snippet || '',
        body: body || detail.data.snippet || '',
        date: dateHeader?.value || new Date().toISOString(),
      })
    }

    return NextResponse.json({ emails })
  } catch (error) {
    console.error('Error fetching emails:', error)
    return NextResponse.json({ error: 'Failed to fetch emails' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const BASIC_EMAIL_PATTERNS = [
  'thank you',
  'thanks',
  'received',
  'acknowledged',
  'got it',
  'sounds good',
  'perfect',
  'great',
  'ok',
  'okay',
]

function isBasicEmail(emailBody: string): boolean {
  const lowerBody = emailBody.toLowerCase().trim()

  // Check if email is very short (likely a simple acknowledgment)
  if (lowerBody.length < 100) {
    return BASIC_EMAIL_PATTERNS.some(pattern => lowerBody.includes(pattern))
  }

  return false
}

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email data required' }, { status: 400 })
    }

    const isBasic = isBasicEmail(email.body)

    const prompt = isBasic
      ? `This is a simple acknowledgment email. Generate a brief, professional reply (2-3 sentences max).

Email From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Generate a concise, friendly reply:`
      : `You are an AI email assistant. Generate a professional, contextually appropriate email reply based on the email below.

Email From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Generate a complete, professional email reply. Include a greeting, address the sender's points, and close appropriately. Be helpful, clear, and professional:`

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: isBasic ? 200 : 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    const reply = message.content[0].type === 'text' ? message.content[0].text : ''

    return NextResponse.json({
      reply,
      isBasic,
    })
  } catch (error) {
    console.error('Error generating reply:', error)
    return NextResponse.json({ error: 'Failed to generate reply' }, { status: 500 })
  }
}

import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Email Agent - AI Email Assistant',
  description: 'Monitor emails and generate intelligent replies',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

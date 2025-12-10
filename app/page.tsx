'use client'

import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'

interface Email {
  id: string
  from: string
  subject: string
  snippet: string
  body: string
  date: string
  threadId: string
}

interface Draft {
  emailId: string
  content: string
  type: 'auto-reply' | 'draft'
  sent?: boolean
}

export default function Home() {
  const [emails, setEmails] = useState<Email[]>([])
  const [drafts, setDrafts] = useState<{ [key: string]: Draft }>({})
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [gmailConnected, setGmailConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    checkGmailConnection()
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isMonitoring) {
      fetchEmails()
      interval = setInterval(() => {
        fetchEmails()
      }, 60000) // Check every minute
    }
    return () => clearInterval(interval)
  }, [isMonitoring])

  const checkGmailConnection = async () => {
    try {
      const res = await fetch('/api/gmail/status')
      const data = await res.json()
      setGmailConnected(data.connected)
    } catch (error) {
      console.error('Error checking Gmail connection:', error)
    }
  }

  const connectGmail = () => {
    window.location.href = '/api/gmail/auth'
  }

  const fetchEmails = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/emails')
      const data = await res.json()

      if (data.emails) {
        setEmails(data.emails)
        setStatus(`Found ${data.emails.length} unread emails`)

        // Generate drafts for new emails
        data.emails.forEach((email: Email) => {
          if (!drafts[email.id]) {
            generateDraft(email)
          }
        })
      }
    } catch (error) {
      console.error('Error fetching emails:', error)
      setStatus('Error fetching emails')
    } finally {
      setLoading(false)
    }
  }

  const generateDraft = async (email: Email) => {
    try {
      setStatus(`Generating reply for: ${email.subject}`)
      const res = await fetch('/api/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()

      if (data.reply) {
        const draft: Draft = {
          emailId: email.id,
          content: data.reply,
          type: data.isBasic ? 'auto-reply' : 'draft'
        }

        setDrafts(prev => ({ ...prev, [email.id]: draft }))

        // Auto-send if enabled and it's a basic email
        if (autoReplyEnabled && data.isBasic) {
          sendReply(email, draft.content)
        }
      }
    } catch (error) {
      console.error('Error generating draft:', error)
    }
  }

  const sendReply = async (email: Email, content: string) => {
    try {
      setStatus(`Sending reply to: ${email.subject}`)
      const res = await fetch('/api/send-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email.from,
          subject: email.subject,
          body: content,
          threadId: email.threadId
        })
      })

      if (res.ok) {
        setDrafts(prev => ({
          ...prev,
          [email.id]: { ...prev[email.id], sent: true }
        }))
        setStatus(`Reply sent to: ${email.from}`)
      }
    } catch (error) {
      console.error('Error sending reply:', error)
      setStatus('Error sending reply')
    }
  }

  const editDraft = (emailId: string, newContent: string) => {
    setDrafts(prev => ({
      ...prev,
      [emailId]: { ...prev[emailId], content: newContent }
    }))
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Email Agent</h1>
          <p className="text-gray-600 mb-4">AI-powered email monitoring and auto-reply assistant</p>

          <div className="flex flex-wrap gap-4 items-center">
            {!gmailConnected ? (
              <button
                onClick={connectGmail}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
              >
                Connect Gmail
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsMonitoring(!isMonitoring)}
                  className={`${
                    isMonitoring ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                  } text-white font-semibold py-2 px-6 rounded-lg transition`}
                >
                  {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
                </button>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoReplyEnabled}
                    onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-gray-700 font-medium">Auto-reply to basic emails</span>
                </label>

                <button
                  onClick={fetchEmails}
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Refresh Emails'}
                </button>
              </>
            )}
          </div>

          {status && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
              {status}
            </div>
          )}
        </div>

        {gmailConnected && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Email List */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Unread Emails ({emails.length})
              </h2>

              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {emails.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    {isMonitoring ? 'Monitoring for new emails...' : 'No unread emails'}
                  </p>
                ) : (
                  emails.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={`p-4 border rounded-lg cursor-pointer transition ${
                        selectedEmail?.id === email.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-semibold text-gray-800 flex-1 pr-2">
                          {email.from}
                        </div>
                        {drafts[email.id]?.sent && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                            Replied
                          </span>
                        )}
                        {drafts[email.id] && !drafts[email.id].sent && (
                          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                            Draft Ready
                          </span>
                        )}
                      </div>
                      <div className="font-medium text-gray-700 mb-1">{email.subject}</div>
                      <div className="text-sm text-gray-600 line-clamp-2">{email.snippet}</div>
                      <div className="text-xs text-gray-400 mt-2">
                        {formatDistanceToNow(new Date(email.date), { addSuffix: true })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Email Detail & Draft */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              {selectedEmail ? (
                <>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Email Details</h2>

                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="mb-2">
                      <span className="font-semibold text-gray-700">From:</span>{' '}
                      <span className="text-gray-600">{selectedEmail.from}</span>
                    </div>
                    <div className="mb-2">
                      <span className="font-semibold text-gray-700">Subject:</span>{' '}
                      <span className="text-gray-600">{selectedEmail.subject}</span>
                    </div>
                    <div className="mb-3">
                      <span className="font-semibold text-gray-700">Date:</span>{' '}
                      <span className="text-gray-600">
                        {new Date(selectedEmail.date).toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-gray-700 whitespace-pre-wrap">{selectedEmail.body}</p>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 mb-3">
                    {drafts[selectedEmail.id]?.sent ? 'Sent Reply' : 'Draft Reply'}
                  </h3>

                  {drafts[selectedEmail.id] ? (
                    <>
                      <textarea
                        value={drafts[selectedEmail.id].content}
                        onChange={(e) => editDraft(selectedEmail.id, e.target.value)}
                        disabled={drafts[selectedEmail.id].sent}
                        className="w-full h-64 p-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                      />

                      {!drafts[selectedEmail.id].sent && (
                        <button
                          onClick={() => sendReply(selectedEmail, drafts[selectedEmail.id].content)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition"
                        >
                          Send Reply
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Generating reply...</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Select an email to view details and draft reply
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

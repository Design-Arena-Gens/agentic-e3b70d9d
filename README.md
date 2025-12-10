# Email Agent - AI Email Assistant

An intelligent email monitoring and auto-reply system powered by Claude AI and Gmail API.

## Features

- 📧 **Email Monitoring**: Automatically monitors your Gmail inbox for new unread emails
- 🤖 **AI-Powered Replies**: Generates intelligent, contextual replies using Claude AI
- ⚡ **Auto-Reply**: Automatically responds to basic emails (acknowledgments, thank-yous)
- ✏️ **Draft Management**: Creates drafts for complex emails that you can review and edit
- 🔄 **Real-time Updates**: Continuous monitoring with automatic refresh
- 💬 **Thread Support**: Maintains email conversation threads

## Setup Instructions

### 1. Gmail API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API
4. Create OAuth 2.0 credentials (Web application type)
5. Add authorized redirect URI: `https://agentic-e3b70d9d.vercel.app/api/gmail/callback`
6. Download the credentials (Client ID and Client Secret)

### 2. Anthropic API Setup

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Create an API key
3. Copy the API key

### 3. Environment Variables

Set these environment variables in Vercel or your `.env.local` file:

```bash
GMAIL_CLIENT_ID=your_gmail_client_id_here
GMAIL_CLIENT_SECRET=your_gmail_client_secret_here
GMAIL_REDIRECT_URI=https://agentic-e3b70d9d.vercel.app/api/gmail/callback
ANTHROPIC_API_KEY=your_anthropic_api_key_here
NEXT_PUBLIC_BASE_URL=https://agentic-e3b70d9d.vercel.app
```

### 4. Deploy to Vercel

```bash
npm install
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-e3b70d9d
```

## Usage

1. **Connect Gmail**: Click "Connect Gmail" and authorize the application
2. **Start Monitoring**: Click "Start Monitoring" to begin watching for new emails
3. **Enable Auto-Reply**: Toggle "Auto-reply to basic emails" to automatically respond to simple emails
4. **Review Drafts**: Click on any email to view the AI-generated reply draft
5. **Edit & Send**: Modify the draft if needed and click "Send Reply"

## How It Works

1. **Email Fetching**: The app fetches unread emails from Gmail every minute when monitoring is active
2. **AI Analysis**: Claude AI analyzes each email to determine if it's a basic acknowledgment or requires a detailed response
3. **Draft Generation**: AI generates contextually appropriate replies
4. **Auto-Reply**: If enabled, basic emails are automatically replied to
5. **Manual Review**: Complex emails generate drafts that you can review and edit before sending

## Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI**: Anthropic Claude 3.5 Sonnet
- **Email**: Gmail API (googleapis)
- **Deployment**: Vercel

## Security Notes

- Tokens are stored in HTTP-only cookies (use a database for production)
- OAuth 2.0 for secure Gmail authentication
- Environment variables for sensitive credentials
- HTTPS enforced in production

## License

MIT

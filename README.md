# InterviewAI Avatar

AI-powered interview practice application with animated avatar candidates.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4o
- **Avatar**: HeyGen Streaming Avatar
- **Deployment**: Vercel

## Features

- 🎭 Animated AI avatar candidate (HeyGen)
- 💬 Real-time chat interface
- 🎤 Voice input support
- 📝 Interview session management
- 📊 Interview feedback & scoring
- 🔐 Authentication with Supabase
- 🎯 Role-specific interview scenarios

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key
- HeyGen API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/interview-ai-avatar.git
cd interview-ai-avatar
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env.local
```

4. Fill in your environment variables in `.env.local`:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# HeyGen
HEYGEN_API_KEY=your_heygen_api_key
HEYGEN_AVATAR_ID=your_avatar_id

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Set up the database:
   - Go to your Supabase dashboard
   - Run the SQL in `supabase/schema.sql` in the SQL Editor

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── interview/     # Interview logic endpoints
│   │   ├── heygen/        # HeyGen avatar endpoints
│   │   └── auth/          # Authentication endpoints
│   ├── interview/[id]/    # Interview session page
│   ├── auth/              # Auth pages
│   └── page.tsx           # Landing page
├── components/            # React components
│   ├── ui/               # Base UI components (shadcn-style)
│   ├── chat-interface.tsx
│   ├── heygen-avatar.tsx
│   └── interview-setup.tsx
├── lib/                   # Core libraries & utilities
│   ├── supabase/         # Supabase clients
│   ├── openai/           # OpenAI integration
│   ├── heygen/           # HeyGen integration
│   ├── store/            # Zustand state management
│   ├── types/            # TypeScript types
│   └── utils.ts          # Utility functions
├── services/             # Business logic services
├── hooks/                # Custom React hooks
└── types/                # Global type definitions
```

## Database Schema

See `supabase/schema.sql` for the complete schema including:
- `profiles` - User profiles
- `interviews` - Interview sessions
- `messages` - Chat messages
- `interview_feedback` - AI-generated feedback

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/interview/respond` | POST | Get AI response for interview |
| `/api/heygen/token` | GET | Get HeyGen streaming token |
| `/api/heygen/speak` | POST | Make avatar speak |
| `/api/transcribe` | POST | Transcribe audio (Whisper) |
| `/api/auth/signout` | POST | Sign out user |

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Add these in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `HEYGEN_API_KEY`
- `HEYGEN_AVATAR_ID`
- `NEXT_PUBLIC_APP_URL` (your production URL)

## License

MIT
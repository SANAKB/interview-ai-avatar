import { InterviewSetup } from '@/components/interview-setup'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold">InterviewAI</span>
            <span className="text-sm text-muted-foreground">Avatar</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <form action="/api/auth/signout" method="POST">
              <button type="submit" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="container mx-auto py-12 px-4">
        <InterviewSetup onStartInterview={handleStartInterview} />
      </main>
    </div>
  )
}

async function handleStartInterview(config: any) {
  // This will be handled by the component
}
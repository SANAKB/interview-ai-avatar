import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { token, text } = await request.json()

    if (!token || !text) {
      return Response.json({ error: 'Missing token or text' }, { status: 400 })
    }

    const response = await fetch('https://api.heygen.com/v1/streaming.task', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': process.env.HEYGEN_API_KEY!,
      },
      body: JSON.stringify({
        session_id: token,
        text,
        task_type: 'speak',
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to send speak command')
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error('HeyGen speak error:', error)
    return Response.json({ error: 'Failed to speak' }, { status: 500 })
  }
}
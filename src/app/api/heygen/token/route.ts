import { createClient } from '@/lib/supabase/server'
import { getHeyGenToken } from '@/lib/heygen'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const apiKey = process.env.HEYGEN_API_KEY
    const avatarId = process.env.HEYGEN_AVATAR_ID

    if (!apiKey || !avatarId) {
      return Response.json({ error: 'HeyGen not configured' }, { status: 500 })
    }

    const result = await getHeyGenToken(apiKey)

    return Response.json({
      token: result.data?.token,
      sessionId: result.data?.session_id,
    })
  } catch (error) {
    console.error('HeyGen token error:', error)
    return Response.json({ error: 'Failed to get token' }, { status: 500 })
  }
}
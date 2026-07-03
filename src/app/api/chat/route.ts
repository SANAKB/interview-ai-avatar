import { createClient } from '@/lib/supabase/server'
import { openai } from '@/lib/openai'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message, agentId, conversationId } = await request.json()

    if (!message || !agentId) {
      return NextResponse.json({ error: 'Missing message or agentId' }, { status: 400 })
    }

    // 1. Get agent with system prompt
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('personality_prompt, name, title, skills, experience_years')
      .eq('id', agentId)
      .eq('is_active', true)
      .single()

    if (agentError || !agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    // 2. Get conversation history if provided
    let conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
    
    if (conversationId) {
      const { data: messages, error: messagesError } = await supabase
        .from('messages')
        .select('role, content')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(20)

      if (!messagesError && messages) {
        conversationHistory = messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content
        }))
      }
    }

    // 3. Build system prompt with agent context
    const systemPrompt = `${agent.personality_prompt}

Your name is ${agent.name}.
Your title: ${agent.title}.
Your experience: ${agent.experience_years} years.
Your skills: ${agent.skills?.join(', ') || 'Not specified'}.

You are in a job interview. Answer naturally as this candidate.`

    // 4. Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: message }
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const response = completion.choices[0]?.message?.content || ''

    // 5. Save messages if conversationId provided
    if (conversationId) {
      await supabase.from('messages').insert([
        { conversation_id: conversationId, role: 'user', content: message },
        { conversation_id: conversationId, role: 'assistant', content: response }
      ])
    }

    return NextResponse.json({ 
      response,
      agent: { name: agent.name, title: agent.title }
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
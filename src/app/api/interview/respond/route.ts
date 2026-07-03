import { createClient } from '@/lib/supabase/server'
import { generateInterviewResponse } from '@/lib/openai'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { interviewId, messages, context } = await request.json()

    if (!interviewId || !messages || !context) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: interview, error: interviewError } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', interviewId)
      .single()

    if (interviewError || !interview) {
      return Response.json({ error: 'Interview not found' }, { status: 404 })
    }

    const formattedMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content,
    }))

    const stream = await generateInterviewResponse(formattedMessages, {
      position: context.position,
      company: context.company,
      jobDescription: context.jobDescription || '',
      interviewState: context.interviewState || 'technical',
    })

    const encoder = new TextEncoder()
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content
            if (content) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`))
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        } catch (error) {
          console.error('Stream error:', error)
          controller.error(error)
        }
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Interview respond error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
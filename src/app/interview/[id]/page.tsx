'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { HeyGenAvatar } from '@/components/heygen-avatar'
import { ChatInterface } from '@/components/chat-interface'
import { Loader2, X, MessageSquare, Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useInterviewStore, useAvatarStore } from '@/lib/store'
import { createClient } from '@/lib/supabase/client'
import { getHeyGenToken } from '@/lib/heygen'

export default function InterviewPage() {
  const router = useRouter()
  const params = useParams()
  const interviewId = params.id as string

  const { 
    currentInterview, 
    messages, 
    setCurrentInterview, 
    setMessages, 
    addMessage,
    isLoading,
    setLoading,
    setError 
  } = useInterviewStore()

  const { isConnected, isSpeaking, isListening, setConnected, setSpeaking, setListening } = useAvatarStore()

  const [heygenToken, setHeyGenToken] = useState<string | null>(null)
  const [heygenSessionId, setHeyGenSessionId] = useState<string | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [audioChunks, setAudioChunks] = useState<Blob[]>([])

  const supabase = createClient()

  useEffect(() => {
    loadInterview()
    initHeyGen()
  }, [interviewId])

  const loadInterview = async () => {
    setLoading(true)
    try {
      const { data: interview, error } = await supabase
        .from('interviews')
        .select('*')
        .eq('id', interviewId)
        .single()

      if (error) throw error

      setCurrentInterview(interview)

      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('interview_id', interviewId)
        .order('created_at', { ascending: true })

      if (messagesError) throw messagesError

      setMessages(messagesData || [])
    } catch (error) {
      console.error('Error loading interview:', error)
      setError('Failed to load interview')
    } finally {
      setLoading(false)
    }
  }

  const initHeyGen = async () => {
    try {
      const tokenResponse = await fetch('/api/heygen/token')
      if (!tokenResponse.ok) throw new Error('Failed to get HeyGen token')
      
      const { token, sessionId } = await tokenResponse.json()
      setHeyGenToken(token)
      setHeyGenSessionId(sessionId)
    } catch (error) {
      console.error('HeyGen init error:', error)
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!currentInterview) return

    try {
      // Add user message
      const userMessage = await supabase
        .from('messages')
        .insert({
          interview_id: interviewId,
          role: 'user',
          content,
        })
        .select()
        .single()

      if (userMessage.error) throw userMessage.error

      addMessage(userMessage.data)

      // Get AI response
      const messagesForAI = [
        ...messages,
        { role: 'user' as const, content },
      ].map(m => ({ role: m.role, content: m.content }))

      const response = await fetch('/api/interview/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId,
          messages: messagesForAI,
          context: {
            position: currentInterview.position,
            company: currentInterview.company,
            jobDescription: currentInterview.job_description,
            interviewState: 'technical',
          },
        }),
      })

      if (!response.ok) throw new Error('Failed to get AI response')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') continue
              try {
                const parsed = JSON.parse(data)
                if (parsed.choices?.[0]?.delta?.content) {
                  assistantContent += parsed.choices[0].delta.content
                }
              } catch {}
            }
          }
        }
      }

      // Save assistant message
      const assistantMessage = await supabase
        .from('messages')
        .insert({
          interview_id: interviewId,
          role: 'assistant',
          content: assistantContent,
        })
        .select()
        .single()

      if (assistantMessage.error) throw assistantMessage.error

      addMessage(assistantMessage.data)

      // Speak with avatar
      if (heygenToken && heygenSessionId) {
        await fetch('/api/heygen/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: heygenToken, text: assistantContent }),
        })
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setError('Failed to send message')
    }
  }

  const handleVoiceInput = async (startRecording: boolean) => {
    if (startRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const recorder = new MediaRecorder(stream)
        setMediaRecorder(recorder)
        setAudioChunks([])

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            setAudioChunks(prev => [...prev, e.data])
          }
        }

        recorder.onstop = async () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
          // Send to Whisper API for transcription
          const formData = new FormData()
          formData.append('file', audioBlob, 'audio.webm')
          
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          })
          
          if (response.ok) {
            const { text } = await response.json()
            if (text) handleSendMessage(text)
          }
        }

        recorder.start()
        setIsRecording(true)
      } catch (error) {
        console.error('Recording error:', error)
      }
    } else {
      mediaRecorder?.stop()
      setIsRecording(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!currentInterview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/')}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              ← Back
            </button>
            <div>
              <h1 className="font-semibold">{currentInterview.title}</h1>
              <p className="text-sm text-muted-foreground">
                {currentInterview.position} at {currentInterview.company}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(
              'px-2 py-1 text-xs rounded-full',
              currentInterview.status === 'in_progress' && 'bg-green-100 text-green-800',
              currentInterview.status === 'completed' && 'bg-blue-100 text-blue-800',
              currentInterview.status === 'created' && 'bg-yellow-100 text-yellow-800',
            )}>
              {currentInterview.status.replace('_', ' ')}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Avatar Panel */}
        <div className="w-full lg:w-1/2 border-r bg-muted/30 flex flex-col">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Candidate Avatar</h2>
            <p className="text-sm text-muted-foreground">Alex - {currentInterview.position}</p>
          </div>
          <div className="flex-1 p-4 flex items-center justify-center">
            {heygenToken && heygenSessionId ? (
              <HeyGenAvatar
                isConnected={isConnected}
                isSpeaking={isSpeaking}
                isListening={isListening}
                className="w-full max-w-md"
              />
            ) : (
              <div className="w-full max-w-md aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            )}
          </div>
          <div className="p-4 border-t bg-background">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
              <span>{isSpeaking ? '🎤 Speaking' : isListening ? '👂 Listening' : '💤 Idle'}</span>
            </div>
          </div>
        </div>

        {/* Chat Panel */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <ChatInterface
            onSendMessage={handleSendMessage}
            onVoiceInput={handleVoiceInput}
            isLoading={isLoading}
            isRecording={isRecording}
          />
        </div>
      </main>
    </div>
  )
}
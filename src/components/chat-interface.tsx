'use client'

import { Send, Mic, MicOff, Loader2, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useInterviewStore } from '@/lib/store'
import type { Message } from '@/lib/types'

interface ChatInterfaceProps {
  onSendMessage: (content: string) => void
  onVoiceInput?: (isRecording: boolean) => void
  isLoading?: boolean
  isRecording?: boolean
}

export function ChatInterface({
  onSendMessage,
  onVoiceInput,
  isLoading = false,
  isRecording = false,
}: ChatInterfaceProps) {
  const { messages } = useInterviewStore()
  const [input, setInput] = React.useState('')
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const scrollAreaRef = React.useRef<HTMLDivElement>(null)
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim())
      setInput('')
    }
  }

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1 pr-2" ref={scrollAreaRef}>
        <div className="flex flex-col gap-4 p-4">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onCopy={() => handleCopy(message.content, message.id)}
              copied={copiedId === message.id}
            />
          ))}
          <div ref={endRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 border-t bg-background">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            className="flex-1 min-h-[50px] max-h-[150px] resize-none"
            disabled={isLoading}
            rows={1}
          />
          <div className="flex flex-col gap-2">
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className="h-10 w-10"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
            {onVoiceInput && (
              <Button
                type="button"
                size="icon"
                onClick={() => onVoiceInput(!isRecording)}
                variant={isRecording ? 'default' : 'outline'}
                className="h-10 w-10"
              >
                {isRecording ? (
                  <Mic className="w-4 h-4 text-red-500" />
                ) : (
                  <MicOff className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}

interface MessageBubbleProps {
  message: Message
  onCopy: () => void
  copied: boolean
}

function MessageBubble({ message, onCopy, copied }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'

  return (
    <div
      className={cn(
        'flex gap-3 animate-fade-in',
        isUser && 'flex-row-reverse'
      )}
    >
      <Avatar className="w-8 h-8 flex-shrink-0">
        <AvatarImage src={isUser ? '/user-avatar.png' : '/avatar-placeholder.png'} alt={isUser ? 'You' : 'Alex'} />
        <AvatarFallback>{isUser ? 'U' : 'A'}</AvatarFallback>
      </Avatar>
      <div
        className={cn(
          'max-w-[70%] rounded-2xl px-4 py-2',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-md'
            : 'bg-muted rounded-bl-md'
        )}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>
        <div className="flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-xs"
            onClick={onCopy}
          >
            {copied ? (
              <Check className="w-3 h-3 text-green-500" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </Button>
          <span className="text-xs text-muted-foreground">
            {new Date(message.created_at).toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  )
}

import React from 'react'
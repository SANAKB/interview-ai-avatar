'use client'

import { Mic, MicOff, Loader2, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import React, { useRef, useEffect, useState } from 'react'

interface HeyGenAvatarProps {
  isConnected?: boolean
  isSpeaking?: boolean
  isListening?: boolean
  className?: string
}

export function HeyGenAvatar({
  isConnected = false,
  isSpeaking = false,
  isListening = false,
  className,
}: HeyGenAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [avatarReady, setAvatarReady] = useState(false)

  useEffect(() => {
    if (containerRef.current) {
      setAvatarReady(true)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full aspect-video bg-gray-100 rounded-xl overflow-hidden',
        className
      )}
    >
      {!avatarReady ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200" />
      )}
      
      <div className="absolute inset-0 flex items-center justify-center gap-4 z-10 pointer-events-none">
        {isSpeaking && (
          <div className="flex items-center gap-2 bg-green-500/90 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
            <Mic className="w-4 h-4" />
            Speaking...
          </div>
        )}
        {isListening && !isSpeaking && (
          <div className="flex items-center gap-2 bg-blue-500/90 text-white px-3 py-1 rounded-full text-sm font-medium animate-pulse">
            <MicOff className="w-4 h-4" />
            Listening...
          </div>
        )}
        {!isConnected && (
          <div className="flex items-center gap-2 bg-yellow-500/90 text-white px-3 py-1 rounded-full text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            Connecting...
          </div>
        )}
        {isConnected && !isSpeaking && !isListening && (
          <div className="flex items-center gap-2 bg-green-500/90 text-white px-3 py-1 rounded-full text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            Ready
          </div>
        )}
      </div>
    </div>
  )
}
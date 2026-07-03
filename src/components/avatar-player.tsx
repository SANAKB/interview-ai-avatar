'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Loader2, Play, Pause, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { 
  LiveAvatarSession, 
  SessionEvent, 
  AgentEventsEnum, 
  SessionState 
} from '@heygen/liveavatar-web-sdk'

interface AvatarPlayerProps {
  /** HeyGen session token */
  token?: string
  /** HeyGen session ID */
  sessionId?: string
  /** Text to speak - triggers new speech when changed */
  text?: string
  /** Language for speech */
  language?: string
  /** Auto-play when text changes */
  autoPlay?: boolean
  /** Callback when avatar starts speaking */
  onSpeakingStart?: () => void
  /** Callback when avatar stops speaking */
  onSpeakingEnd?: () => void
  /** Callback when avatar starts listening */
  onListeningStart?: () => void
  /** Callback when avatar stops listening */
  onListeningEnd?: () => void
  /** Callback on error */
  onError?: (error: Error) => void
  /** Container className */
  className?: string
  /** Video element className */
  videoClassName?: string
}

export function AvatarPlayer({
  token,
  sessionId,
  text,
  language = 'fr-FR',
  autoPlay = true,
  onSpeakingStart,
  onSpeakingEnd,
  onListeningStart,
  onListeningEnd,
  onError,
  className,
  videoClassName,
}: AvatarPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const sessionRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [showControls, setShowControls] = useState(false)
  const isMountedRef = useRef(true)

  // Initialize HeyGen session
  useEffect(() => {
    if (!token || !sessionId) return

    isMountedRef.current = true
    setIsLoading(true)
    setError(null)

    const initAvatar = async () => {
      try {
        const session = new LiveAvatarSession(token, {
          voiceChat: true,
        })

        sessionRef.current = session

        // Set up event handlers using SDK enums
        session.on(SessionEvent.SESSION_STATE_CHANGED, (state: SessionState) => {
          if (!isMountedRef.current) return
          
          if (state === SessionState.CONNECTED) {
            setIsConnected(true)
            setIsLoading(false)
          } else if (state === SessionState.DISCONNECTED) {
            setIsConnected(false)
            setIsSpeaking(false)
            setIsListening(false)
          }
        })

        session.on(AgentEventsEnum.AVATAR_SPEAK_STARTED, () => {
          if (!isMountedRef.current) return
          setIsSpeaking(true)
          onSpeakingStart?.()
        })

        session.on(AgentEventsEnum.AVATAR_SPEAK_ENDED, () => {
          if (!isMountedRef.current) return
          setIsSpeaking(false)
          onSpeakingEnd?.()
        })

        session.on(AgentEventsEnum.USER_SPEAK_STARTED, () => {
          if (!isMountedRef.current) return
          setIsListening(true)
          onListeningStart?.()
        })

        session.on(AgentEventsEnum.USER_SPEAK_ENDED, () => {
          if (!isMountedRef.current) return
          setIsListening(false)
          onListeningEnd?.()
        })

        session.on(SessionEvent.SESSION_DISCONNECTED, (reason: string) => {
          if (!isMountedRef.current) return
          setIsConnected(false)
          console.warn('HeyGen session disconnected:', reason)
        })

        // Start session
        await session.start()

        // Attach video element
        if (videoRef.current) {
          session.attach(videoRef.current)
        }

      } catch (err) {
        if (!isMountedRef.current) return
        const error = err instanceof Error ? err : new Error('Failed to initialize avatar')
        setError(error)
        setIsLoading(false)
        onError?.(error)
      }
    }

    initAvatar()

    return () => {
      isMountedRef.current = false
      sessionRef.current?.stop()
    }
  }, [token, sessionId, onSpeakingStart, onSpeakingEnd, onListeningStart, onListeningEnd, onError])

  // Speak text when it changes
  useEffect(() => {
    if (!text || !sessionRef.current || !isConnected || !autoPlay) return
    if (isSpeaking) return // Don't interrupt current speech

    const speak = async () => {
      try {
        await sessionRef.current.speak({ text, language })
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to speak')
        setError(error)
        onError?.(error)
      }
    }

    speak()
  }, [text, isConnected, isSpeaking, autoPlay, language, onError])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const handlePlay = useCallback(async () => {
    if (!sessionRef.current || !text) return
    try {
      await sessionRef.current.speak({ text, language })
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to speak')
      setError(error)
      onError?.(error)
    }
  }, [text, language, onError])

  const handleStop = useCallback(async () => {
    if (!sessionRef.current) return
    try {
      await sessionRef.current.interrupt()
    } catch (err) {
      console.error('Failed to stop:', err)
    }
  }, [])

  const handleMuteToggle = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
    }
  }, [])

  if (error) {
    return (
      <div className={cn('relative bg-red-50 border border-red-200 rounded-xl p-6', className)}>
        <div className="flex items-center gap-3 text-red-700">
          <Loader2 className="w-5 h-5 text-red-400" />
          <div>
            <p className="font-medium">Erreur de l'avatar</p>
            <p className="text-sm">{error.message}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className={cn('relative bg-gray-100 rounded-xl overflow-hidden', className)}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className={cn('w-full h-auto', videoClassName)}
        autoPlay
        playsInline
        muted
        style={{ minHeight: '300px' }}
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100/80 flex items-center justify-center z-10">
          <div className="text-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
            <p className="text-gray-600">Connexion à l'avatar...</p>
          </div>
        </div>
      )}

      {/* Status Indicators */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        {/* Connection Status */}
        <div className={cn(
          'px-3 py-1 rounded-full text-xs font-medium transition-colors',
          isConnected 
            ? 'bg-green-500/90 text-white' 
            : 'bg-yellow-500/90 text-white'
        )}>
          {isConnected ? '● Connecté' : '● Connexion...'}
        </div>

        {/* Speaking/Listening Status */}
        {isSpeaking && (
          <div className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/90 text-white animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
            Parle...
          </div>
        )}
        {isListening && !isSpeaking && (
          <div className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/90 text-white animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Écoute...
          </div>
        )}
      </div>

      {/* Controls */}
      {showControls && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-black/50 rounded-lg pointer-events-auto">
          <button
            onClick={handlePlay}
            disabled={isSpeaking || !isConnected}
            className={cn(
              'p-2 rounded-lg transition-colors',
              isSpeaking ? 'bg-blue-500 text-white' : 'bg-white/20 text-white hover:bg-white/30'
            )}
            title={isSpeaking ? 'En cours...' : 'Parler'}
          >
            {isSpeaking ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          
          <button
            onClick={handleStop}
            disabled={!isSpeaking}
            className={cn(
              'p-2 rounded-lg bg-white/20 text-white hover:bg-white/30 transition-colors',
              !isSpeaking && 'opacity-50 cursor-not-allowed'
            )}
            title="Arrêter"
          >
            <VolumeX className="w-5 h-5" />
          </button>

          <button
            onClick={handleMuteToggle}
            className="p-2 rounded-lg bg-white/20 text-white hover:bg-white/30 transition-colors"
            title={videoRef.current?.muted ? 'Activer le son' : 'Couper le son'}
          >
            {videoRef.current?.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      )}

      {/* Disconnected State */}
      {!isLoading && !isConnected && !error && (
        <div className="absolute inset-0 bg-gray-100/80 flex items-center justify-center z-10">
          <div className="text-center text-gray-500">
            <p>Avatar déconnecté</p>
            <p className="text-sm">Vérifiez votre token et session ID</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default AvatarPlayer
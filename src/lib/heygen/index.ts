import { LiveAvatarSession, SessionConfig, SessionEvent, SessionState, AgentEventsEnum } from '@heygen/liveavatar-web-sdk'

interface HeyGenConfig {
  apiKey: string
  avatarId: string
  quality?: 'low' | 'medium' | 'high'
  language?: string
}

export class HeyGenAvatar {
  private session: LiveAvatarSession | null = null
  private config: HeyGenConfig
  private eventHandlers: Map<string, Function[]> = new Map()

  constructor(config: HeyGenConfig) {
    this.config = config
  }

  async initialize(container: HTMLElement): Promise<void> {
    const sessionConfig: SessionConfig = {
      voiceChat: true,
    }

    this.session = new LiveAvatarSession(this.config.apiKey, sessionConfig)
    
    this.session.on(SessionEvent.SESSION_STATE_CHANGED, (state: SessionState) => {
      this.emit('stateChanged', state)
    })
    
    this.session.on(AgentEventsEnum.AVATAR_SPEAK_STARTED, () => {
      this.emit('speaking', true)
    })
    
    this.session.on(AgentEventsEnum.AVATAR_SPEAK_ENDED, () => {
      this.emit('speaking', false)
    })
    
    this.session.on(AgentEventsEnum.USER_SPEAK_STARTED, () => {
      this.emit('listening', true)
    })
    
    this.session.on(AgentEventsEnum.USER_SPEAK_ENDED, () => {
      this.emit('listening', false)
    })

    await this.session.start()
    
    // Attach video element to container
    const video = document.createElement('video')
    video.autoplay = true
    video.playsInline = true
    video.muted = true
    container.appendChild(video)
    this.session.attach(video)
  }

  async speak(text: string): Promise<void> {
    if (!this.session) {
      throw new Error('Avatar not initialized')
    }
    this.session.message(text)
  }

  async startListening(): Promise<void> {
    if (!this.session) {
      throw new Error('Avatar not initialized')
    }
    this.session.startListening()
  }

  async stopListening(): Promise<void> {
    if (!this.session) {
      throw new Error('Avatar not initialized')
    }
    this.session.stopListening()
  }

  on(event: 'speaking' | 'listening' | 'idle' | 'stateChanged', callback: (value: boolean | SessionState) => void): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, [])
    }
    this.eventHandlers.get(event)!.push(callback)
  }

  off(event: 'speaking' | 'listening' | 'idle' | 'stateChanged', callback: (value: boolean | SessionState) => void): void {
    const handlers = this.eventHandlers.get(event)
    if (handlers) {
      const index = handlers.indexOf(callback)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    }
  }

  private emit(event: string, value: boolean | SessionState): void {
    const handlers = this.eventHandlers.get(event)
    if (handlers) {
      handlers.forEach(handler => handler(value))
    }
  }

  destroy(): void {
    this.session?.stop()
    this.session = null
    this.eventHandlers.clear()
  }

  get isSpeaking(): boolean {
    return this.session?.state === SessionState.CONNECTED
  }

  get isListening(): boolean {
    return this.session?.state === SessionState.CONNECTED
  }

  get isConnected(): boolean {
    return this.session?.state === SessionState.CONNECTED
  }
}

export async function createHeyGenSession(apiKey: string, avatarId: string) {
  const response = await fetch('https://api.heygen.com/v1/streaming.create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': apiKey,
    },
    body: JSON.stringify({
      avatar_name: avatarId,
      quality: 'high',
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to create HeyGen session')
  }

  return response.json()
}

export async function getHeyGenToken(apiKey: string) {
  const response = await fetch('https://api.heygen.com/v1/streaming.create_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': apiKey,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to get HeyGen token')
  }

  return response.json()
}
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Interview, Message, InterviewFeedback } from '@/lib/types'

interface InterviewState {
  currentInterview: Interview | null
  messages: Message[]
  feedback: InterviewFeedback | null
  isLoading: boolean
  error: string | null
  
  setCurrentInterview: (interview: Interview | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setFeedback: (feedback: InterviewFeedback | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set) => ({
      currentInterview: null,
      messages: [],
      feedback: null,
      isLoading: false,
      error: null,

      setCurrentInterview: (interview) => set({ currentInterview: interview }),
      setMessages: (messages) => set({ messages }),
      addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
      setFeedback: (feedback) => set({ feedback }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      reset: () => set({
        currentInterview: null,
        messages: [],
        feedback: null,
        isLoading: false,
        error: null,
      }),
    }),
    {
      name: 'interview-storage',
      partialize: (state) => ({
        currentInterview: state.currentInterview,
        messages: state.messages,
        feedback: state.feedback,
      }),
    }
  )
)

interface AvatarState {
  isSpeaking: boolean
  isListening: boolean
  isConnected: boolean
  setSpeaking: (speaking: boolean) => void
  setListening: (listening: boolean) => void
  setConnected: (connected: boolean) => void
}

export const useAvatarStore = create<AvatarState>((set) => ({
  isSpeaking: false,
  isListening: false,
  isConnected: false,
  setSpeaking: (isSpeaking) => set({ isSpeaking }),
  setListening: (isListening) => set({ isListening }),
  setConnected: (isConnected) => set({ isConnected }),
}))
export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string
}

export interface Interview {
  id: string
  user_id: string
  title: string
  position: string
  company: string | null
  job_description: string | null
  status: 'created' | 'in_progress' | 'completed' | 'archived'
  duration_minutes: number
  created_at: string
  updated_at: string
  started_at: string | null
  completed_at: string | null
}

export interface Message {
  id: string
  interview_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  audio_url: string | null
  video_url: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface InterviewFeedback {
  id: string
  interview_id: string
  overall_score: number | null
  communication_score: number | null
  technical_score: number | null
  strengths: string[]
  improvements: string[]
  summary: string | null
  detailed_feedback: Record<string, unknown>
  created_at: string
}

export interface CreateInterviewInput {
  title: string
  position: string
  company?: string
  job_description?: string
  duration_minutes?: number
}

export interface InterviewContext {
  position: string
  company: string
  jobDescription: string
  interviewState: 'introduction' | 'technical' | 'behavioral' | 'closing' | 'completed'
}
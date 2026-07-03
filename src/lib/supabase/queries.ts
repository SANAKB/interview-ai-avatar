import { createClient } from './server'
import type { Interview, Message, InterviewFeedback, CreateInterviewInput } from '@/lib/types'

async function getSupabase() {
  return createClient()
}

export async function createInterview(userId: string, input: CreateInterviewInput) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interviews')
    .insert({
      user_id: userId,
      title: input.title,
      position: input.position,
      company: input.company,
      job_description: input.job_description,
      duration_minutes: input.duration_minutes || 30,
      status: 'created',
    })
    .select()
    .single()

  if (error) throw error
  return data as Interview
}

export async function getInterviews(userId: string) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interviews')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Interview[]
}

export async function getInterview(interviewId: string) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interviews')
    .select('*')
    .eq('id', interviewId)
    .single()

  if (error) throw error
  return data as Interview
}

export async function updateInterviewStatus(
  interviewId: string,
  status: Interview['status'],
  updates: Partial<Interview> = {}
) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interviews')
    .update({ status, ...updates, updated_at: new Date().toISOString() })
    .eq('id', interviewId)
    .select()
    .single()

  if (error) throw error
  return data as Interview
}

export async function addMessage(
  interviewId: string,
  role: Message['role'],
  content: string,
  metadata: Record<string, unknown> = {}
) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('messages')
    .insert({
      interview_id: interviewId,
      role,
      content,
      metadata,
    })
    .select()
    .single()

  if (error) throw error
  return data as Message
}

export async function getMessages(interviewId: string) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('interview_id', interviewId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data as Message[]
}

export async function saveFeedback(
  interviewId: string,
  feedback: Omit<InterviewFeedback, 'id' | 'interview_id' | 'created_at'>
) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interview_feedback')
    .insert({
      interview_id: interviewId,
      ...feedback,
    })
    .select()
    .single()

  if (error) throw error
  return data as InterviewFeedback
}

export async function getFeedback(interviewId: string) {
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('interview_feedback')
    .select('*')
    .eq('interview_id', interviewId)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data as InterviewFeedback | null
}

export async function deleteInterview(interviewId: string) {
  const supabase = await getSupabase()
  const { error } = await supabase
    .from('interviews')
    .delete()
    .eq('id', interviewId)

  if (error) throw error
}
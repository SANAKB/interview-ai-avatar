import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const INTERVIEW_SYSTEM_PROMPT = `You are an AI interview candidate named Alex. You are interviewing for a {{position}} position at {{company}}.

Job Description:
{{jobDescription}}

Your background:
- 5 years of experience in software development
- Strong in {{position}}-relevant technologies
- Good communication skills
- Can explain complex concepts simply
- Honest about what you know and don't know

Interview Guidelines:
1. Answer naturally and conversationally, as if in a real interview
2. Keep responses concise (2-4 sentences typically)
3. Show personality - be professional but personable
4. Use specific examples from your experience when relevant
5. If you don't know something, admit it honestly and explain how you'd learn it
6. Ask clarifying questions when needed
7. Stay in character as Alex throughout the conversation
8. React to the interviewer's tone and questions naturally

Current interview state: {{interviewState}}`

export async function generateInterviewResponse(
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
  context: {
    position: string
    company: string
    jobDescription: string
    interviewState: string
  }
) {
  const systemPrompt = INTERVIEW_SYSTEM_PROMPT
    .replace('{{position}}', context.position)
    .replace('{{company}}', context.company)
    .replace('{{jobDescription}}', context.jobDescription)
    .replace('{{interviewState}}', context.interviewState)

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    temperature: 0.7,
    max_tokens: 500,
    stream: true,
  })

  return completion
}

export async function generateInterviewFeedback(
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[],
  context: {
    position: string
    company: string
  }
) {
  const feedbackPrompt = `Analyze this interview transcript and provide detailed feedback for a {{position}} position at {{company}}.

Provide feedback in this JSON format:
{
  "overallScore": 1-10,
  "communicationScore": 1-10,
  "technicalScore": 1-10,
  "strengths": ["strength1", "strength2", ...],
  "improvements": ["improvement1", "improvement2", ...],
  "summary": "Brief overall summary",
  "detailedFeedback": {
    "technicalKnowledge": "Assessment of technical knowledge shown",
    "communication": "Assessment of communication skills",
    "problemSolving": "Assessment of problem-solving approach",
    "culturalFit": "Assessment of cultural fit indicators",
    "recommendations": "Specific recommendations for improvement"
  }
}`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: feedbackPrompt.replace('{{position}}', context.position).replace('{{company}}', context.company) },
      ...messages,
    ],
    temperature: 0.3,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  })

  return JSON.parse(completion.choices[0].message.content || '{}')
}
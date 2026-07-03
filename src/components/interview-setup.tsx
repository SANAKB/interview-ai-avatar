'use client'

import { ArrowRight, Briefcase, Building2, Clock, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface InterviewSetupProps {
  onStartInterview: (config: InterviewConfig) => void
  isLoading?: boolean
}

interface InterviewConfig {
  title: string
  position: string
  company: string
  jobDescription: string
  duration: number
}

export function InterviewSetup({ onStartInterview, isLoading = false }: InterviewSetupProps) {
  const [config, setConfig] = React.useState<InterviewConfig>({
    title: '',
    position: '',
    company: '',
    jobDescription: '',
    duration: 30,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (config.title && config.position && config.company) {
      onStartInterview(config)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">New Interview Session</CardTitle>
        <CardDescription>
          Configure your interview practice session
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-6">
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Session Title</Label>
            <Input
              id="title"
              value={config.title}
              onChange={(e) => setConfig({ ...config, title: e.target.value })}
              placeholder="e.g., Senior Frontend Developer Interview"
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="position">Position <span className="text-red-500">*</span></Label>
              <Input
                id="position"
                value={config.position}
                onChange={(e) => setConfig({ ...config, position: e.target.value })}
                placeholder="e.g., Senior Software Engineer"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company <span className="text-red-500">*</span></Label>
              <Input
                id="company"
                value={config.company}
                onChange={(e) => setConfig({ ...config, company: e.target.value })}
                placeholder="e.g., TechCorp Inc."
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <select
              id="duration"
              value={config.duration}
              onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) })}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobDescription">Job Description (Optional)</Label>
            <Textarea
              id="jobDescription"
              value={config.jobDescription}
              onChange={(e) => setConfig({ ...config, jobDescription: e.target.value })}
              placeholder="Paste the job description here for a more tailored interview..."
              rows={6}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button
            type="submit"
            size="lg"
            disabled={isLoading || !config.title || !config.position || !config.company}
            className="gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                Start Interview
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

import React from 'react'
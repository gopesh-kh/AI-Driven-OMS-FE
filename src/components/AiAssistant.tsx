import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { Send, Sparkles } from 'lucide-react'
import { inventoryApi, type AiAskResponse } from '../services/api'
import { toast } from '../services/toast'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'

const SUGGESTED_QUESTIONS = [
  'Show stock valuation and top stocked products',
  'Which approvals are pending right now?',
  'Give me a demand forecast summary',
  'How many open purchase orders do we have?',
] as const

export function AiAssistant() {
  const [askAi, { isLoading }] = inventoryApi.useAskAiMutation()
  const [response, setResponse] = useState<AiAskResponse | null>(null)

  async function submitQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim()
    if (trimmed.length < 2) {
      toast.warning('Enter a short question about your inventory.')
      return
    }

    const result = await askAi({ question: trimmed })
    if ('error' in result) {
      toast.error('Unable to reach the AI assistant right now.')
      return
    }

    setResponse(result.data)
    form.reset()
  }

  const form = useForm({
    defaultValues: { question: '' },
    onSubmit: async ({ value }) => {
      await submitQuestion(value.question)
    },
  })

  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Sparkles className="size-4" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>AI Assistant</CardTitle>
                <CardDescription>
                  Ask read-only questions about stock, valuation, approvals, purchase orders, and
                  demand forecasts.
                </CardDescription>
              </div>
            </div>
            <span className="inline-flex rounded-md border border-primary/20 bg-primary-soft px-2 py-0.5 font-medium text-primary text-xs">
              Local rule engine (free)
            </span>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <form.Field name="question">
              {(field) => (
                <Input
                  name={field.name}
                  value={field.state.value}
                  aria-label="Ask the AI inventory assistant"
                  placeholder="Ask e.g. Show stock valuation or pending approvals..."
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </form.Field>
            <Button type="submit" disabled={isLoading} className="shrink-0">
              <Send className="size-4" aria-hidden="true" />
              <span>{isLoading ? 'Thinking…' : 'Ask'}</span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => void submitQuestion(prompt)}
                className="rounded-full border bg-muted/60 px-3 py-1.5 text-muted-foreground text-xs transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
              >
                {prompt}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {response && (
        <Card aria-live="polite">
          <CardHeader className="border-b pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Answer</CardTitle>
              <span className="rounded bg-muted px-2 py-0.5 font-medium text-muted-foreground text-xs">
                Intent: {response.intent} · Source: {response.source}
              </span>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 pt-4">
            <p className="text-sm leading-relaxed">{response.answer}</p>
            {response.insights.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {response.insights.map((item) => (
                  <div key={item.label} className="rounded-xl border bg-muted/30 p-3.5">
                    <p className="text-muted-foreground text-xs">{item.label}</p>
                    <p className="mt-1 font-bold text-lg tracking-tight">{item.value}</p>
                    <p className="mt-0.5 text-muted-foreground text-xs">{item.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

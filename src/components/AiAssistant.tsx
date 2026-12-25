import { REPORTING } from '../constants/reporting'
import { usePinnedInsight } from '../hooks/usePinnedInsight'
import { ReportScope } from './ReportScope'
import { downloadReport } from '../helpers/reporting'
import { API_HEADERS } from '../constants/api'
import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { Send, Sparkles } from 'lucide-react'
import { inventoryApi, type AiAskResponse } from '../services/api'
import { toast } from '../services/toast'
import { AI_COPY, AI_SUGGESTED_QUESTIONS } from '../constants/ai'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { StatusBadge } from './ui/status-badge'

export interface AiAssistantProps {
  compact?: boolean
}

export function AiAssistant({ compact = false }: AiAssistantProps) {
  const { pin } = usePinnedInsight()
  const [warehouse, setWarehouse] = useState('')
  const [days, setDays] = useState<number>(REPORTING.defaultHorizon)
  const [askAi, { isLoading }] = inventoryApi.useAskAiMutation()
  const [warning, setWarning] = useState<string>()
  const [response, setResponse] = useState<AiAskResponse | null>(null)

  async function submitQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim()
    setResponse(null)
    setWarning(undefined)
    if (trimmed.length < AI_COPY.minLength || trimmed.length > AI_COPY.maxLength) {
      const message =
        trimmed.length < AI_COPY.minLength
          ? AI_COPY.shortQuestionWarning
          : AI_COPY.longQuestionWarning
      setWarning(message)
      toast.warning(message)
      return
    }

    const result = await askAi({
      question: trimmed,
      warehouseId: warehouse || undefined,
      horizonDays: days,
    })
    if ('error' in result) {
      toast.error(AI_COPY.requestError)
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
    <div className="grid gap-4">
      <Card className={compact ? 'border-0 bg-transparent shadow-none' : undefined}>
        {!compact && (
          <CardHeader className="border-b">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Sparkles className="size-4" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>{AI_COPY.title}</CardTitle>
                  <CardDescription>{AI_COPY.description}</CardDescription>
                </div>
              </div>
              <StatusBadge variant="primary">{AI_COPY.engineBadge}</StatusBadge>
            </div>
          </CardHeader>
        )}
        <CardContent className={compact ? 'grid gap-3 p-0' : 'grid gap-4 pt-5'}>
          {compact && (
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground text-xs">{AI_COPY.description}</p>
              <StatusBadge variant="primary" className="shrink-0">
                {AI_COPY.engineBadge}
              </StatusBadge>
            </div>
          )}
          <fieldset disabled={isLoading}>
            <ReportScope
              warehouse={warehouse}
              days={days}
              onWarehouse={(value) => {
                setWarehouse(value)
                setResponse(null)
              }}
              onDays={(value) => {
                setDays(value)
                setResponse(null)
              }}
              forecast
            />
          </fieldset>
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
                  disabled={isLoading}
                  aria-invalid={!!warning}
                  name={field.name}
                  value={field.state.value}
                  aria-label={AI_COPY.inputLabel}
                  placeholder={AI_COPY.inputPlaceholder}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setWarning(undefined)
                    field.handleChange(event.target.value)
                  }}
                />
              )}
            </form.Field>
            <Button type="submit" disabled={isLoading} className="shrink-0">
              <Send className="size-4" aria-hidden="true" />
              <span>{isLoading ? AI_COPY.thinkingButton : AI_COPY.askButton}</span>
            </Button>
          </form>
          {warning && (
            <p role="alert" className="text-sm text-destructive">
              {warning}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {AI_SUGGESTED_QUESTIONS.map((prompt) => (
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
              <CardTitle className="text-base">{AI_COPY.answerTitle}</CardTitle>
              <StatusBadge variant="muted">
                {AI_COPY.intentLabel}: {response.intent} · {AI_COPY.sourceLabel}: {response.source}
              </StatusBadge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 pt-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => pin(response)}>
                {REPORTING.pin}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  downloadReport(JSON.stringify(response), REPORTING.file, API_HEADERS.json)
                }
              >
                {REPORTING.save}
              </Button>
            </div>
            <p className="text-sm leading-relaxed">{response.answer}</p>
            {response.insights.length > 0 && (
              <div
                className={compact ? 'grid gap-2.5' : 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'}
              >
                {response.insights.map((item) => (
                  <div key={item.label} className="rounded-xl border bg-muted/30 p-3.5">
                    <p className="text-muted-foreground text-xs">{item.label}</p>
                    <p className="mt-1 font-bold text-lg tracking-tight">{item.value}</p>
                    <p className="mt-0.5 text-muted-foreground text-xs">{item.detail}</p>
                    {item.backtestErrorUnits != null && (
                      <p className="mt-2 text-sm font-medium">
                        {AI_COPY.backtest(item.backtestErrorUnits)}
                      </p>
                    )}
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

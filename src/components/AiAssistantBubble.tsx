import { useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import { AI_COPY } from '../constants/ai'
import { AiAssistant } from './AiAssistant'
import { Button } from './ui/button'

export function AiAssistantBubble() {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label={AI_COPY.title}
          className="flex max-h-[min(42rem,calc(100vh-7rem))] w-[min(28rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
        >
          <div className="flex shrink-0 items-center justify-between border-b bg-card px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Sparkles className="size-4" aria-hidden="true" />
              </div>
              <p className="font-semibold text-sm">{AI_COPY.title}</p>
            </div>
            <button
              type="button"
              aria-label={AI_COPY.closeBubbleLabel}
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <AiAssistant compact />
          </div>
        </section>
      )}

      <Button
        type="button"
        size="lg"
        aria-expanded={open}
        aria-label={open ? AI_COPY.closeBubbleLabel : AI_COPY.openBubbleLabel}
        onClick={() => setOpen((current) => !current)}
        className="size-13 rounded-full shadow-lg transition-transform hover:scale-105"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Sparkles className="size-5" aria-hidden="true" />
        )}
      </Button>
    </div>
  )
}

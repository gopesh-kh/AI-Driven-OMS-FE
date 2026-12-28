import { usePinnedInsight } from '../hooks/usePinnedInsight'
import { REPORTING } from '../constants/reporting'
import { Button } from './ui/button'
export function PinnedInsight() {
  const { pinned, pin } = usePinnedInsight()
  if (!pinned) {
    return null
  }
  return (
    <section className="mb-4 grid gap-2 rounded-lg border bg-card p-4">
      <h2 className="font-semibold">{REPORTING.pinned}</h2>
      <p>{pinned.answer}</p>
      {pinned.insights.map((item) => (
        <p key={item.label}>
          {item.label} · {item.value}
        </p>
      ))}
      <Button variant="outline" onClick={() => pin(null)}>
        {REPORTING.unpin}
      </Button>
    </section>
  )
}

import { Boxes } from 'lucide-react'
import { Identity } from '../components/Identity'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { useHealth } from '../hooks/useHealth'
import { Button } from '../components/ui/button'
import { COPY } from '../constants/copy'

export function Setup() {
  const { status, checkAgain } = useHealth()

  return (
    <main className="mx-auto max-w-6xl p-4 md:p-10">
      <header className="flex items-center justify-between border-b pb-5">
        <h1 className="flex items-center gap-3 font-semibold text-xl">
          <Boxes className="text-primary" />
          {COPY.brand}
        </h1>
        <ThemeSwitch />
      </header>
      <Identity />
      <footer className="mt-8 flex flex-wrap items-center gap-3 text-muted-foreground text-sm">
        <span role="status">{status}</span>
        <Button variant="ghost" onClick={checkAgain}>
          {COPY.refresh}
        </Button>
      </footer>
    </main>
  )
}

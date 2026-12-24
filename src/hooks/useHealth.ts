import { useState, useEffect } from 'react'
import { HealthClient } from '../services/health'
const client = new HealthClient()
export function useHealth() {
  const [attempt, retry] = useState(0)
  const [status, setStatus] = useState('Checking…')
  useEffect(() => {
    const controller = new AbortController()
    client
      .check(controller.signal)
      .then(setStatus)
      .catch(() => {
        if (!controller.signal.aborted) setStatus('API unavailable')
      })
    return () => controller.abort()
  }, [attempt])

  return { status, checkAgain: () => retry((value) => value + 1) }
}

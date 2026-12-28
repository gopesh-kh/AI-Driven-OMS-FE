import { useEffect } from 'react'
import { CONNECTIVITY_COPY } from '../constants/connectivity'
import { isBrowserOffline } from '../services/connectivity'
import { toast } from '../services/toast'

export function useBackendConnectivity() {
  useEffect(() => {
    if (isBrowserOffline()) {
      toast.error(CONNECTIVITY_COPY.browserOffline)
    }

    const handleOffline = () => {
      toast.error(CONNECTIVITY_COPY.browserOffline)
    }

    const handleOnline = () => {
      toast.success(CONNECTIVITY_COPY.browserOnline)
    }

    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])
}

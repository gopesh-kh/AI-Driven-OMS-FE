import { COPY } from '../constants/copy'
import { useHealthCheckQuery } from '../services/healthApi'

export function useHealth() {
  const { data, isFetching, isError, refetch } = useHealthCheckQuery()

  let status: string = COPY.loading
  if (!isFetching) {
    if (isError || !data) {
      status = COPY.unavailable
    } else if (!data.databaseConnected) {
      status = 'Database unavailable'
    } else {
      status = 'Connected'
    }
  }

  return { status, checkAgain: () => void refetch() }
}

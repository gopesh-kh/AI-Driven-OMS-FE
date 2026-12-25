import { Identity } from '../components/Identity'
import { useBackendConnectivity } from '../hooks/useBackendConnectivity'

export function Setup() {
  useBackendConnectivity()
  return <Identity />
}

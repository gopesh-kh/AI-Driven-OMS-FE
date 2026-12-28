/** Log state transitions without request data, stack traces or repeated polling noise. */
export class AvailabilityLog {
  private failure?: string

  unavailable(reason: string) {
    if (this.failure === reason) {
      return
    }
    this.failure = reason
    console.warn('[Inventory] ' + reason)
  }

  recovered() {
    if (!this.failure) {
      return
    }
    this.failure = undefined
    console.info('[Inventory] Connection restored.')
  }
}

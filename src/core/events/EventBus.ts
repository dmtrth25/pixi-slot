type Handler<T = unknown> = (payload?: T) => void

export class EventBus {
  private listeners = new Map<string, Set<Handler>>()

  on<T = unknown>(event: string, handler: Handler<T>) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }

    this.listeners.get(event)?.add(handler as Handler)
  }

  off<T = unknown>(event: string, handler: Handler<T>) {
    this.listeners.get(event)?.delete(handler as Handler)
  }

  emit<T = unknown>(event: string, payload?: T) {
    this.listeners.get(event)?.forEach(handler => handler(payload))
  }
}

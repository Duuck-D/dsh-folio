import type { ReuseRequest } from '../core/reuse.ts'
import type { Scope } from './registry.ts'

// Exactly one editor owns the draft. Keep it above the recyclable card surface.
export class Desk {
  private current?: ReuseRequest
  private listeners = new Set<() => void>()
  private hosts = new Map<Scope, Set<symbol>>()
  private owner?: symbol
  get = () => this.current
  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
  private notify() {
    for (const fn of this.listeners) fn()
  }
  open(request: ReuseRequest) {
    if (this.current) return
    // A second toolbar can appear in the middle of an edit. Keep React's
    // editor state on the surface that opened it, including a standalone card.
    this.owner = this.hosts.get(request.scope)?.values().next().value
    if (!this.owner && (!request.card || request.card.edition)) return
    this.current = request
    this.notify()
  }
  close = () => {
    this.current = undefined
    this.owner = undefined
    this.notify()
  }
  forHost(key: symbol, scope?: Scope, card?: symbol) {
    const request = this.current
    if (!request) return
    if (card) return !this.owner && request.card?.id === card ? request : undefined
    return this.owner === key && scope === request.scope ? request : undefined
  }
  detachCard(id: symbol) {
    if (!this.owner && this.current?.card?.id === id) this.close()
  }
  register(scope: Scope, key: symbol) {
    const hosts = this.hosts.get(scope) ?? new Set<symbol>()
    hosts.add(key)
    this.hosts.set(scope, hosts)
    return () => {
      if (!hosts.delete(key)) return
      if (!hosts.size) this.hosts.delete(scope)
      if (this.current?.scope === scope && this.owner === key) this.close()
    }
  }
}

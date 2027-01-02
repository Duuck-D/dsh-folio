import * as React from 'react'
import { record, type Call, type Preferences, type Methods } from '../core/model.ts'

const defaults: Preferences = {
  render: true,
  aesthetic: false,
  preferredStyle: '',
  styleLabel: '',
  swatches: [],
  fontsRoot: '',
  extraFonts: [],
}

export interface Connection {
  rpc?: {
    call: (namespace: string, method: string, payload: unknown, signal?: AbortSignal) => Promise<unknown>
  }
}

function service(connection?: Connection): Call {
  return async function request<K extends keyof Methods>(key: K, ...args: unknown[]): Promise<Methods[K][1]> {
    const rpc = connection?.rpc
    if (!rpc?.call) throw new Error('请检查 DSH 连接')
    const signal = args[1] instanceof AbortSignal ? args[1] : undefined
    const response = await rpc.call('/' + __FOLIO_ID__, key, args[0] || {}, signal)
    const result = record(response)
    const value = record(result.value ?? result)
    const error = record(value.error || result.error)
    if (value.error || result.error || result.ok === false)
      throw new Error(typeof error.message === 'string' ? error.message : 'DSH 服务未能完成请求')
    if (key === 'cancel-revision' || key === 'cancel-draft') return (result.value ?? response) === true
    return value as unknown as Methods[K][1]
  }
}

export interface State extends Preferences {
  instance: number
  trusted: boolean
  revision: number
  problem: string
  disposed: boolean
}
export type Setting = 'render' | 'aesthetic' | 'trusted'

export class Session {
  readonly call: Call
  private readonly connected: boolean
  private readonly listeners = new Set<() => void>()
  private state: State
  private confirmed: Preferences
  private queue = Promise.resolve()
  private revision = 0
  constructor(connection?: Connection) {
    this.connected = !!connection?.rpc?.call
    this.call = service(connection)
    this.confirmed = { ...defaults, render: !this.connected }
    this.state = { ...this.confirmed, instance: 0, trusted: false, revision: 0, problem: '', disposed: false }
  }
  // An instance owns its settings. Never start an external resource or run a
  // previous instance's scripts while waiting for the current host to answer.
  reset() {
    if (this.state.disposed) return
    this.revision++
    this.queue = Promise.resolve()
    this.confirmed = { ...defaults, render: !this.connected }
    this.set({
      ...this.confirmed,
      hostVersion: undefined,
      instance: this.state.instance + 1,
      trusted: false,
      problem: '',
    })
    void this.restore()
  }
  get snapshot() {
    return this.state
  }
  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => {
      this.listeners.delete(notify)
    }
  }
  get = () => this.state
  private set(patch: Partial<State>) {
    if (this.state.disposed) return
    const next = { ...this.state, ...patch }
    if (!next.render || next.disposed) next.trusted = next.aesthetic = false
    if (!next.render || next.trusted !== this.state.trusted || next.instance !== this.state.instance)
      next.revision++
    this.state = next
    for (const notify of this.listeners) notify()
  }
  private serialize(job: (instance: number) => Promise<void>) {
    const instance = this.state.instance
    const result = this.queue.then(() => {
      if (!this.state.disposed && instance === this.state.instance) return job(instance)
    })
    this.queue = result.then(
      () => {},
      () => {},
    )
    return result
  }
  private commit(instance: number, revision: number, settings: Preferences) {
    if (this.state.disposed || instance !== this.state.instance) return
    const { render, aesthetic, preferredStyle, styleLabel, swatches, fontsRoot, extraFonts, hostVersion } = {
      ...this.confirmed,
      ...settings,
    }
    this.confirmed = {
      render,
      aesthetic,
      preferredStyle,
      styleLabel,
      swatches,
      fontsRoot,
      extraFonts,
      hostVersion,
    }
    if (revision !== this.revision) return
    this.set({ ...this.confirmed, problem: '' })
  }
  async restore() {
    if (!this.connected || this.state.disposed) return
    const revision = ++this.revision
    const instance = this.state.instance
    try {
      const value = await this.call('get-state')
      if (typeof value.render !== 'boolean') throw Error('无效设置')
      if (revision === this.revision) this.commit(instance, revision, value)
    } catch {
      if (revision === this.revision) this.set({ problem: '未能读取设置，请检查 DSH 连接并重新读取偏好。' })
    }
  }
  toggle(key: Setting) {
    if ((key !== 'render' && !this.state.render) || this.state.disposed) return
    if (key === 'trusted') {
      this.set({ trusted: !this.state.trusted })
      return
    }
    const revision = ++this.revision
    this.set({ [key]: !this.state[key], problem: '' })
    const { render, aesthetic } = this.state
    if (!this.connected) return
    void this.serialize(async instance => {
      try {
        const saved = await this.call('set-state', { render, aesthetic })
        if (typeof saved.render !== 'boolean') throw Error('无效设置')
        // Earlier writes can finish after a later click.
        this.commit(instance, revision, { ...saved, render, aesthetic })
      } catch {
        if (revision === this.revision)
          this.set({ ...this.confirmed, problem: '保存失败，已恢复上次设置。请检查 DSH 连接。' })
      }
    })
  }
  async choose(slug: string) {
    const revision = ++this.revision
    await this.serialize(async instance => {
      const saved = await this.call('set-style', { style: slug, activate: true })
      this.commit(instance, revision, { ...this.confirmed, ...saved })
    })
  }
  dispose() {
    this.set({ disposed: true, render: false })
    this.listeners.clear()
  }
}
export const useSession = (session: Session) => React.useSyncExternalStore(session.subscribe, session.get)

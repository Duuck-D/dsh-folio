import type { Call } from '../core/model.ts'
import type { RenderModule } from '../core/ports.ts'

// The viewer decides when to update or recycle its surface. Every work,
// draft and template preview gets the same read-only interaction policy.
export function mountPreview(
  engine: RenderModule,
  host: HTMLElement,
  call: Call,
  fail: (message: string) => void,
) {
  return engine.mount(host, { call, reply: () => false }, state => fail(state.failure || ''), {
    readOnly: true,
    collect: () => {},
  })
}

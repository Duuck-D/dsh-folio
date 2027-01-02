import { capturePng } from './capture.ts'

// Serialized into srcdoc. Do not import anything into this function.
function bridge(capture: typeof capturePng) {
  window.addEventListener('message', async event => {
    if (event.source !== parent || event.data?.vcp !== 'snapshot' || event.ports.length !== 1) return
    const port = event.ports[0]
    try {
      port.postMessage(await capture(document.body, ''))
    } catch (error) {
      // Keep all sandbox messages, exception text and stack traces private.
      const code = error instanceof Error ? error.cause : undefined
      port.postMessage({ error: code === 'layout' || code === 'raster' ? code : 'capture' })
    } finally {
      port.close()
    }
  })
  Object.defineProperty(window, 'input', {
    configurable: true,
    writable: true,
    value: (text: unknown) => {
      if (typeof text === 'string' && text.length <= 2000) parent.postMessage({ vcp: 'input', text }, '*')
    },
  })
  addEventListener('DOMContentLoaded', () => {
    let last = 0
    const size = () => {
      const body = document.body
      if (!body) return
      const height = Math.ceil(Math.max(body.scrollHeight, body.getBoundingClientRect().height))
      if (height !== last) parent.postMessage({ vcp: 'size', height }, '*')
      last = height
    }
    size()
    if (window.ResizeObserver && document.body) new ResizeObserver(size).observe(document.body)
    window.addEventListener('load', size)
  })
}

export function frameDocument(source: string, css: string) {
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'"
  const prefix =
    '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '">' +
    '<meta name="referrer" content="no-referrer">' +
    '<style>body{margin:0;display:flow-root;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}:where(body:has(> #vcp-root)){container:folio-card / inline-size}img,canvas,svg{max-width:100%}' +
    css +
    '</style>' +
    '<script>(' +
    bridge.toString() +
    ')(' +
    capturePng.toString() +
    ')</script>'
  // Install the policy before any model-provided opening tag, including <html>.
  return prefix + source.replace(/^\s*<!doctype[^>]*>/i, '')
}

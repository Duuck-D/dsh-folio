import { fontRoot, included } from '../core/typefaces.ts'

async function toURL(url: string, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(6500)
  const res = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    redirect: 'error',
  })
  if (!res.ok || res.redirected) throw Error('字体不可用')
  if (url.startsWith(fontRoot) && res.headers.get('X-Folio-Bundled') !== '1')
    throw Error('导出时只能嵌入画页内置字体')
  const data = await res.arrayBuffer()
  if (data.byteLength > 16 * 1024 * 1024) throw Error('字体过大')
  return new Promise<string>((resolve, reject) => {
    const file = new FileReader()
    file.onerror = reject
    file.onload = () => resolve(String(file.result))
    file.readAsDataURL(new Blob([data], { type: 'font/woff2' }))
  })
}

export async function embedFonts(css: string, signal?: AbortSignal) {
  const font = /url\(\s*(['"]?)(\/dsh-folio\/(?:fonts\/[\w-]+|vendor\/fonts\/KaTeX_[\w-]+)\.woff2)\1\s*\)/g
  const urls = new Set(
    Array.from(css.matchAll(font), m => m[2]).filter(
      path => path.startsWith('/dsh-folio/vendor/fonts/') || included.test(path.slice(fontRoot.length)),
    ),
  )
  const assets = new Map<string, string>()
  await Promise.all(
    [...urls].map(async url => {
      try {
        assets.set(url, await toURL(url, signal))
      } catch {
        signal?.throwIfAborted()
        /* Fall back to the system font. */
      }
    }),
  )
  return {
    // A missing asset or a same-name mounted font must not leave a live host URL behind.
    css: css.replace(font, (_all, _q, url) => (assets.has(url) ? 'url(' + assets.get(url) + ')' : 'local("")')),
    skipped: assets.size !== urls.size,
    licensed: assets.size > 0 || css.includes('FolioKaTeX_'),
  }
}

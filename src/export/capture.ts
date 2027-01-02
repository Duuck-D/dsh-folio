import type { Capture } from '../core/ports.ts'
// Keep this function independent of module scope. An opaque sandbox takes its
// own screenshot. Only a PNG can cross its one-use message port back to DSH.
export async function capturePng(root: HTMLElement, fontCss: string, tall = false): Promise<Capture> {
  if (!root || !root.isConnected) throw Error('卡片尚未就绪')
  const doc = document
  // Returning from source view unhides the parent before the opaque
  // document necessarily has a viewport. Check its own layout, even when
  // requestAnimationFrame is paused in a background window.
  const sandbox = !tall && root === doc.body
  if (sandbox) {
    const deadline = performance.now() + 800
    while (!(root.offsetWidth || root.scrollWidth) || !(root.offsetHeight || root.scrollHeight)) {
      if (!root.isConnected || performance.now() >= deadline)
        throw Error('交互卡片尚未显示', { cause: 'layout' })
      await new Promise(resolve => setTimeout(resolve, 40))
    }
  }
  const source = [root, ...root.querySelectorAll<HTMLElement>('*')]
  if (source.length > 12000) throw Error('内容过长，请下载 HTML')
  if (doc.fonts) await Promise.race([doc.fonts.ready, new Promise(resolve => setTimeout(resolve, 1500))])
  const width = Math.max(root.scrollWidth, root.offsetWidth)
  const height = Math.max(root.scrollHeight, root.offsetHeight)
  if (width < 1 || height < 1) throw Error('请切换到渲染视图后再导出', { cause: 'layout' })
  const scale = Math.min(
    2,
    8192 / width,
    (tall ? 16384 : 8192) / height,
    Math.sqrt(16000000 / (width * height)),
  )
  if (scale < 0.35) throw Error('卡片尺寸过大，请下载 HTML')
  const blank = doc.implementation.createHTMLDocument('')
  const clone = blank.importNode(root, true)
  const copied = [clone, ...clone.querySelectorAll<HTMLElement>('*')]
  let skipped = false
  const pseudo: string[] = []
  // A negative z-index illustration can sit behind its own panel when
  // isolation is lost outside the shadow tree. Preserve the stacking context.
  const paint = (
    'fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset ' +
    'stroke-opacity text-anchor dominant-baseline stop-color stop-opacity paint-order marker-start marker-mid marker-end ' +
    'vector-effect shape-rendering clip-rule mask-image'
  ).split(' ')
  // Geometry and local references remain in the copied SVG attributes. Its
  // inner shapes do not participate in the surrounding grid or box layout.
  const shapes = (
    'display visibility opacity transform transform-origin transform-box color clip-path filter isolation ' +
    'font-family font-size font-weight font-style letter-spacing word-spacing text-decoration writing-mode ' +
    'white-space text-shadow direction text-transform width height'
  )
    .split(' ')
    .concat(paint)
  const props = (
    'display position top bottom left right z-index isolation box-sizing width height min-width min-height max-width max-height ' +
    'margin padding float clear overflow overflow-wrap white-space vertical-align visibility opacity transform transform-origin ' +
    'background background-clip box-shadow border border-radius border-top border-right border-bottom border-left ' +
    'outline outline-offset table-layout border-spacing border-collapse text-align text-decoration text-indent text-shadow ' +
    'font-family font-size font-weight font-style font-variant-numeric line-height letter-spacing word-spacing word-break ' +
    'list-style-type list-style-position writing-mode text-orientation text-transform direction color text-overflow -webkit-text-fill-color ' +
    'flex flex-flow justify-content justify-items align-content align-items align-self justify-self order gap grid-template-columns ' +
    'grid-template-rows grid-auto-flow grid-column grid-row object-fit object-position aspect-ratio clip-path filter'
  )
    .split(' ')
    .concat(paint)
  function copyStyle(from: CSSStyleDeclaration, to: CSSStyleDeclaration, keys = props) {
    for (const key of keys) {
      let value = from.getPropertyValue(key)
      if (
        !value ||
        (value === 'none' &&
          ['filter', 'box-shadow', 'text-shadow', 'clip-path', 'transform', 'mask-image'].includes(key))
      )
        continue
      // Keep local SVG references. Drop background images that cannot be read without another request.
      if (value.includes('url(')) {
        value = value.replace(/url\(["']?[^"')#]*#([^"')]+)["']?\)/g, 'url(#$1)')
        if (/url\(["']?(?!#|data:image\/)[a-z/]/i.test(value)) {
          skipped = true
          continue
        }
      }
      to.setProperty(key, value)
    }
  }
  for (let i = 0; i < source.length; i++) {
    const el = source[i]
    let out = copied[i]
    const tag = el.localName
    if (
      el.hasAttribute('data-folio-inspect') ||
      el.classList.contains('vcp-mermaid-toolbar') ||
      /^(?:script|style|link|base|meta|object|embed|iframe|frame|noscript|template|audio|source)$/i.test(tag)
    ) {
      if (tag === 'iframe') skipped = true
      out.remove()
      continue
    }
    if (!out.style || !el.isConnected) continue
    if (el instanceof HTMLImageElement || el instanceof HTMLCanvasElement || el instanceof HTMLVideoElement) {
      const picture = blank.createElement('img')
      try {
        const w =
          el instanceof HTMLImageElement
            ? el.naturalWidth
            : el instanceof HTMLVideoElement
              ? el.videoWidth
              : el.width
        const h =
          el instanceof HTMLImageElement
            ? el.naturalHeight
            : el instanceof HTMLVideoElement
              ? el.videoHeight
              : el.height
        if (!w || !h || w * h > 16000000) throw Error('image size')
        // Preserve already decoded, local JPEG data. Continue freezing other
        // formats through canvas because PNG, GIF and WebP can be animated.
        if (el instanceof HTMLImageElement && /^data:image\/jpeg;base64,\/9j\//i.test(el.currentSrc)) {
          picture.src = el.currentSrc
        } else {
          const surface = doc.createElement('canvas')
          try {
            surface.width = w
            surface.height = h
            surface.getContext('2d')!.drawImage(el, 0, 0)
            picture.src = surface.toDataURL('image/png')
          } finally {
            surface.width = surface.height = 0
          }
        }
      } catch {
        skipped = true
        picture.alt = el.getAttribute('alt') || '图片未嵌入'
      }
      out.replaceWith(picture)
      out = picture
    }
    for (const name of out.getAttributeNames()) {
      const value = out.getAttribute(name) || ''
      if (
        /^(?:on|style$|srcdoc$|srcset$|autofocus$|nonce$|action$|formaction$)/i.test(name) ||
        (/^(?:src|href|xlink:href)$/i.test(name) && !/^(?:#|data:image\/)/i.test(value))
      ) {
        if (tag === 'image') skipped = true
        out.removeAttribute(name)
      }
    }
    if (el instanceof HTMLInputElement) {
      out.setAttribute('value', el.type === 'password' || el.type === 'file' ? '' : el.value)
      out.toggleAttribute('checked', el.checked)
    } else if (el instanceof HTMLTextAreaElement) out.textContent = el.value
    else if (el instanceof HTMLOptionElement) out.toggleAttribute('selected', el.selected)
    const computed = getComputedStyle(el)
    const svg = el instanceof SVGElement
    copyStyle(computed, out.style, svg && tag !== 'svg' ? shapes : props)
    if (i === 0) {
      out.style.margin = '0'
      out.style.position = 'relative'
      out.style.inset = 'auto'
      out.style.transform = 'none'
      // Keep an author's rounded clipping edge unless the capture needs
      // to expose a scrollable root beyond its original bounds.
      if (width > root.offsetWidth || height > root.offsetHeight) out.style.overflow = 'visible'
    }
    if (tag === 'canvas' || tag === 'img' || svg) continue
    for (const side of ['::before', '::after']) {
      const ps = getComputedStyle(el, side)
      if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.content.includes('url('))
        continue
      const style = blank.createElement('span').style
      style.content = ps.content
      copyStyle(ps, style)
      out.setAttribute('data-png-el', String(i))
      pseudo.push('[data-png-el="' + i + '"]' + side + '{' + style.cssText + '}')
    }
  }
  const layer = blank.createElement('div')
  const sheet = blank.createElement('style')
  sheet.textContent = (fontCss || '') + pseudo.join('\n')
  if (clone.localName === 'body') {
    const holder = blank.createElement('div')
    holder.style.cssText = clone.style.cssText
    holder.append(...Array.from(clone.childNodes))
    layer.append(sheet, holder)
  } else layer.append(sheet, clone)
  const xml = new XMLSerializer().serializeToString(layer)
  if (xml.length > 32000000) throw Error('内容过长，请下载 HTML')
  // PDF chapters can be taller than an ordinary download. Retry at the
  // conservative size if the browser cannot decode the taller SVG surface.
  async function raster(density: number) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      Math.max(1, Math.floor(width * density)) +
      '" height="' +
      Math.max(1, Math.floor(height * density)) +
      '" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '"><foreignObject x="0" y="0" width="100%" height="100%">' +
      xml +
      '</foreignObject></svg>'
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    await img.decode()
    const canvas = doc.createElement('canvas')
    try {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) throw new DOMException('浏览器无法生成图片', 'InvalidStateError')
      context.drawImage(img, 0, 0)
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new DOMException('浏览器无法生成图片', 'EncodingError')
      return { blob, skipped }
    } finally {
      canvas.width = canvas.height = 0
    }
  }
  if (sandbox) {
    // Retry only the already serialized pixels, never the card's scripts,
    // input messages or a permanent size/security failure.
    for (let attempt = 0; ; attempt++) {
      try {
        return await raster(scale)
      } catch (error) {
        if (
          attempt ||
          !(error instanceof DOMException) ||
          !['EncodingError', 'InvalidStateError', 'AbortError'].includes(error.name)
        )
          throw Error('交互卡片绘制失败', { cause: 'raster' })
        await new Promise(resolve => setTimeout(resolve, 60))
      }
    }
  }
  if (tall && height * scale > 8192) {
    try {
      return await raster(scale)
    } catch {
      return raster(8192 / height)
    }
  }
  return raster(scale)
}

export async function framePng(frame: HTMLIFrameElement, signal: AbortSignal): Promise<Capture> {
  const peer = frame.contentWindow
  if (!peer || !frame.isConnected || signal.aborted) throw Error('交互卡片已关闭')
  const channel = new MessageChannel()
  const port = channel.port1
  let timer = 0
  let closed: () => void
  try {
    return await new Promise<Capture>((resolve, reject) => {
      closed = () => reject(new Error('交互卡片已关闭'))
      signal.addEventListener('abort', closed, { once: true })
      timer = window.setTimeout(() => reject(new Error('交互卡片导出超时，请重试')), 12000)
      port.onmessage = function (event) {
        const { blob, skipped, error } = event.data || {}
        if (!frame.isConnected || frame.contentWindow !== peer) return closed()
        if (error === 'layout') return reject(new Error('交互卡片尚未显示，请重试'))
        if (error === 'raster') return reject(new Error('交互卡片绘制失败，请重试'))
        if (error === 'capture') return reject(new Error('交互卡片截图失败，请下载 HTML'))
        if (!(blob instanceof Blob) || blob.type !== 'image/png' || !blob.size || blob.size > 64000000)
          reject(new Error('无法导出交互卡片，请下载 HTML'))
        else resolve({ blob, skipped: !!skipped })
      }
      peer.postMessage({ vcp: 'snapshot' }, '*', [channel.port2])
    })
  } finally {
    window.clearTimeout(timer)
    signal.removeEventListener('abort', closed!)
    port.close()
  }
}

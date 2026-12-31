// Keep the transition on the presentation shell. The disposable work inside
// it and the HTML and PNG exported from the same tree always stay at rest.
export async function stillFrame(host: HTMLElement, signal: AbortSignal) {
  const shadow = host.shadowRoot
  const root = shadow?.getElementById('vcp-root')
  if (!shadow || !root) return
  const style = document.createElement('style')
  style.dataset.folioLayer = 'still'
  style.textContent =
    '@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }'
  shadow.prepend(style)
  for (const node of [root, ...root.querySelectorAll<HTMLElement>('[style]')]) {
    // Inline !important declarations outrank even the first cascade layer.
    for (const name of Array.from(node.style || []))
      if (/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(name)) node.style.removeProperty(name)
  }
  // stop() does not survive a clone or a later HTML download.
  for (const marquee of root.querySelectorAll('marquee')) {
    const note = document.createElement('div')
    for (const attr of marquee.attributes) {
      if (/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(attr.name))
        note.setAttribute(attr.name, attr.value)
    }
    note.append(...marquee.childNodes)
    marquee.replaceWith(note)
  }
  // A CSS override can't freeze animated GIF, WebP or APNG media. Drawing an
  // image to canvas uses its default image or first frame. Never fetch a URL.
  for (const image of root.querySelectorAll<HTMLImageElement>('img[src]')) {
    if (!/^data:image\/(?:gif|png|webp);base64,/i.test(image.src)) continue
    // Avoid decoding and re-encoding ordinary, still PNGs and WebP files.
    if (!/image\/gif;/i.test(image.src)) {
      try {
        const bytes = atob(image.src.slice(image.src.indexOf(',') + 1))
        if (!bytes.includes('acTL') && !bytes.includes('ANIM') && !bytes.startsWith('GIF8')) continue
      } catch {
        /* Use the normal image decoder below. */
      }
    }
    signal.throwIfAborted()
    image.loading = 'eager'
    try {
      await image.decode()
      signal.throwIfAborted()
      const { naturalWidth: width, naturalHeight: height } = image
      if (!width || !height || width * height > 16_000_000 || Math.max(width, height) > 16384)
        throw Error('图片过大。')
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw Error('无法固定图片。')
      ctx.drawImage(image, 0, 0)
      image.src = canvas.toDataURL()
      canvas.width = canvas.height = 0
      await image.decode()
    } catch {
      signal.throwIfAborted()
      image.alt ||= '此图片无法静态显示'
      image.removeAttribute('src')
    }
  }
}

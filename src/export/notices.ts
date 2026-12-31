import codeLicense from '../../LICENSE'

export function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Place the notices outside the artwork, including the sandboxed interactive
// frame. A pair or album carries one copy regardless of the number of cards.
export function notices(fontNotices?: string) {
  const style = 'margin:1rem;font:13px/1.6 system-ui,sans-serif'
  const text = (value: string) =>
    '<pre style="white-space:pre-wrap;overflow-wrap:anywhere">' + escape(value) + '</pre>'
  return (
    '<details data-folio-code-license style="' +
    style +
    '"><summary>画页代码许可</summary>' +
    '<p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>' +
    text(codeLicense) +
    '</details>' +
    (fontNotices
      ? '<details data-folio-licenses style="' +
        style +
        '"><summary>字体与公式排版许可</summary>' +
        text(fontNotices) +
        '</details>'
      : '')
  )
}

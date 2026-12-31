import type { Inventory } from './model.ts'

export const fontRoot = '/dsh-folio/fonts/'
export const faceURL = (rel: string) => fontRoot + rel.split('/').map(encodeURIComponent).join('/')
export const included =
  /^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/
export const localFace = /^FolioLocal-[a-f0-9]{16}$/
export const subsetFace = /^[A-Za-z][A-Za-z0-9-]*-Subset$/
export function mentionsFace(text: string) {
  return text.includes('-Subset') || text.includes('FolioLocal-')
}

export function faceRule(name: string, file: string) {
  if (
    (!subsetFace.test(name) && !localFace.test(name)) ||
    !file ||
    file.split('/').some(x => !x || x === '.' || x === '..')
  )
    return ''
  return '@font-face{font-family:"' + name + '";src:url("' + faceURL(file) + '");font-display:swap}'
}
export function useFaces(data: Inventory, names: string[]) {
  let css = ''
  for (const name of new Set(names)) {
    if (!data.installed[name]) continue
    const rule = faceRule(name, data.aliasMap[name])
    if (!rule) continue
    if (!document.querySelector('style[data-folio-face="' + name + '"]')) {
      const node = document.createElement('style')
      node.dataset.folioFace = name
      node.textContent = rule
      document.head.append(node)
    }
    if (included.test(data.aliasMap[name]) && !localFace.test(name)) css += rule
  }
  return css
}
export function detectFaces(source: string) {
  return [...new Set(source.match(/\b(?:[A-Za-z][A-Za-z0-9-]*-Subset|FolioLocal-[a-f0-9]{16})\b/g) || [])]
}

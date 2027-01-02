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
export function detectFaces(source: string) {
  return [...new Set(source.match(/\b(?:[A-Za-z][A-Za-z0-9-]*-Subset|FolioLocal-[a-f0-9]{16})\b/g) || [])]
}

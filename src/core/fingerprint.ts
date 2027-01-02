// Compact, opaque references for bookmarks and sources. Include position and
// content to distinguish duplicate and edited cards without saving their text.
export function fingerprint(value: string) {
  let a = 0x811c9dc5,
    b = 0x9e3779b9
  for (let i = 0; i < value.length; i++) {
    const n = value.charCodeAt(i)
    a = Math.imul(a ^ n, 16777619)
    b = Math.imul(b ^ n, 2246822519)
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36)
}

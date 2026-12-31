// Device aliases still apply with extensions, including superscript digits.
// https://learn.microsoft.com/windows/win32/fileio/naming-a-file
export function isDeviceName(name: string) {
  return /^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(name)
}

function stem(value: string) {
  // Bound the filename even on UTF-8 filesystems. Avoid splitting an emoji
  // and trim again after truncation, which can expose a final space or dot.
  return value
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trimStart()
    .slice(0, 80)
    .replace(/[\ud800-\udbff]$/, '')
    .replace(/[\s.]+$/, '')
}

export function nameFor(title: string, fallback = '画页') {
  const name = stem(title) || stem(fallback) || '画页'
  return isDeviceName(name) ? '_' + name : name
}

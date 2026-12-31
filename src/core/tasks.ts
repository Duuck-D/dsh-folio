// A shared in-flight operation, with failures evicted so the next use can retry.
export function once<T>(work: (attempt: number) => Promise<T>) {
  let current: Promise<T> | undefined
  let attempt = 0
  return () =>
    (current ??= work(attempt++).catch(error => {
      current = undefined
      throw error
    }))
}
export const vendor = (path: string, retry = 0) =>
  '/' + __FOLIO_ID__ + '/vendor/' + path + '?v=' + __FOLIO_VERSION__ + (retry ? '&retry=' + retry : '')
export function download(file: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export { nameFor } from './filenames.ts'

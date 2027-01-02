// Shared algorithms depend only on the ECMAScript standard library.
// @ts-expect-error These modules must also run without a browser.
export type BrowserDocument = typeof document
// @ts-expect-error These modules must also run without Node.
export type NodeProcess = typeof process
// @ts-expect-error A dynamic index may point past the end of a list.
export const unchecked: number = ([] as number[])[0]

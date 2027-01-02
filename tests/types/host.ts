export type NodeProcess = typeof process
// @ts-expect-error A server must not depend on browser globals.
export type BrowserWindow = typeof window
// @ts-expect-error The service runs without the DOM.
export type BrowserDocument = typeof document

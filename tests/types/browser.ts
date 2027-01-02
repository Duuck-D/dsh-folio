// Compiled with the actual client dependency graph, including ambient declarations.
export type BrowserDocument = typeof document
// @ts-expect-error Node globals must not leak through a browser dependency.
export type NodeProcess = typeof process
// @ts-expect-error The injected client factory does not provide Node buffers.
export type NodeBuffer = typeof Buffer

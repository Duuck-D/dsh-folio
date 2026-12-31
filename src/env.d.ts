declare const __FOLIO_VERSION__: string
declare const __FOLIO_ID__: string
declare module '*.html' {
  const text: string
  export default text
}
declare module '*.txt' {
  const text: string
  export default text
}
declare module '*.svg' {
  const url: string
  export default url
}
declare module '*.css' {
  const text: string
  export default text
}
declare module 'react-dom' {
  export function createPortal(
    children: import('react').ReactNode,
    container: Element,
    key?: string,
  ): import('react').ReactPortal
}
declare module 'katex/contrib/auto-render' {
  export default function autoRender(root: HTMLElement, config: Record<string, unknown>): void
}

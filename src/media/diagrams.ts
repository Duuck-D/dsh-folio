import { createMermaid } from 'mermaid'

// Own the registry. Only the renderer consumes the resulting SVG, after sanitation.
// Never mount Mermaid in the host document or bind its callback handlers.
const mermaid = createMermaid()
mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'neutral',
  limits: { maxSourceLength: 50000, maxEdges: 500 },
})

export function render(id: string, source: string) {
  return mermaid.render(id, source)
}

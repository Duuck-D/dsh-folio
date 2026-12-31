import autoRender from 'katex/contrib/auto-render'
import css from 'katex/dist/katex.min.css'

// Page-level font names must not compete with DSH's own Markdown math. Only
// expose the faces globally. The actual rules belong to the rendering shadow.
export const styles = css
  .replace(/,url\([^)]+\.(woff|ttf)\)\s*format\([^)]+\)/g, '')
  .replace(/KaTeX_([A-Za-z0-9]+)(?![\w-])/g, 'FolioKaTeX_$1')
  .replace(/url\(fonts\//g, 'url(/dsh-folio/vendor/fonts/')

const delimiters = [
  ['$$', '$$', true],
  ['\\[', '\\]', true],
  ['\\(', '\\)', false],
  ['$', '$', false],
  ...['align', 'align*', 'equation', 'equation*', 'gather', 'gather*'].map(env => [
    '\\begin{' + env + '}',
    '\\end{' + env + '}',
    true,
  ]),
].map(([left, right, display]) => ({ left, right, display }))

export function render(root: HTMLElement) {
  autoRender(root, {
    delimiters,
    ignoredClasses: ['mermaid', 'katex'],
    throwOnError: false,
    trust: false,
    maxExpand: 500,
    maxSize: 50,
  })
}

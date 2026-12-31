// All model-supplied labels, values and titles enter as text nodes.
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text) node.textContent = text
  return node
}

export function button(label: string, action: string, run: () => void) {
  const node = el('button', '', label)
  node.type = 'button'
  node.dataset.compareAction = action
  node.onclick = run
  return node
}

export function style(css: string, layer: string) {
  const node = el('style', '', css)
  node.dataset.folioLayer = layer
  return node
}

export function select(title: string, labels: string[], selected: number, change: (i: number) => void) {
  const node = el('select')
  node.setAttribute('aria-label', title)
  labels.forEach((label, i) => node.add(new Option(label, String(i), false, selected === i)))
  node.onchange = () => change(node.selectedIndex)
  return node
}

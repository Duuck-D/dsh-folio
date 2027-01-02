import type { Inventory } from '../core/model.ts'
import { faceRule, included, localFace } from '../core/typefaces.ts'

export function useFaces(data: Inventory, names: string[]) {
  let css = ''
  for (const name of new Set(names)) {
    if (!data.installed[name]) continue
    const rule = faceRule(name, data.aliasMap[name])
    if (!rule) continue
    if (!document.querySelector('style[data-folio-face="' + name + '"]')) {
      const node = document.createElement('style')
      node.dataset.folioFace = name
      node.textContent = rule
      document.head.append(node)
    }
    if (included.test(data.aliasMap[name]) && !localFace.test(name)) css += rule
  }
  return css
}

// Patch the common prefix of a stream. The browser owns focus, scroll positions,
// dirty input values and the open state of an unchanged disclosure.
export function reconcile(live: Element, incoming: Element) {
  // An incomplete trend can turn into a plot, or lose its plot when an
  // invalid timestamp arrives. An optional disclosure and the only visible
  // data table can occupy the same position but have different defaults.
  const keepOpen =
    live.localName === 'details' &&
    live.getAttribute('data-folio-readings') === incoming.getAttribute('data-folio-readings')
  for (const attr of [...live.attributes]) {
    if (attr.name === 'open' && keepOpen) continue
    if (!incoming.hasAttributeNS(attr.namespaceURI, attr.localName)) live.removeAttributeNode(attr)
  }
  for (const attr of incoming.attributes) {
    if (attr.name === 'open' && keepOpen) continue
    if (live.getAttributeNS(attr.namespaceURI, attr.localName) !== attr.value) {
      live.setAttributeNS(attr.namespaceURI, attr.name, attr.value)
    }
  }
  const a = Array.from(live.childNodes),
    b = Array.from(incoming.childNodes)
  for (let i = 0; i < b.length; i++) {
    const from = a[i],
      to = b[i]
    if (!from) live.append(to)
    else if (from.nodeName !== to.nodeName || from.nodeType !== to.nodeType) from.replaceWith(to)
    else if (from.nodeType === Node.ELEMENT_NODE) reconcile(from as Element, to as Element)
    else if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue
  }
  for (let i = b.length; i < a.length; i++) a[i].remove()
}

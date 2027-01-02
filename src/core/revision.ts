// The model never receives a DOM node, selector, whole card or chart readings.
// Only a value of the selected kind may come back. The renderer owns the layout.
type Words = { kind: 'title' | 'text'; text: string }
type Palette = { kind: 'illustration'; colors: string[] }
export type Region = Words | Palette | { kind: 'chart'; chart: 'bars' | 'trend' }
export type Suggestion =
  Words | Palette | { kind: 'chart'; color: string; variant: 'solid' | 'gradient' | 'soft' }

export type RevisionId = { sessionId: string; libraryId: string; requestId: string }
export type RevisionRequest = RevisionId & { region: Region; idea: string }

function invalid(): never {
  throw Error('请选择支持的文字、插画或图表，并检查建议格式。')
}

function fields(value: unknown, count: number) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value)) ||
    Reflect.ownKeys(value).length !== count ||
    !Object.hasOwn(value, 'kind')
  )
    invalid()
  return value as Record<string, unknown>
}

function color(value: unknown) {
  if (typeof value !== 'string' || !/^#[\da-f]{6}$/i.test(value)) invalid()
  return value.toUpperCase()
}

function palette(value: unknown) {
  if (!Array.isArray(value) || !value.length || value.length > 12 || Object.keys(value).length !== value.length)
    invalid()
  return Array.from(value, color)
}

// Labels such as "Position: Lead" and "Data: 2026 Q1" are ordinary copy.
// Reject declaration syntax and executable markup, not the field names alone.
function codeLike(value: string) {
  if (/<\s*[a-z!/?]|[{}]|@import\b|\b(?:url|expression)\s*\(|\b(?:javascript|vbscript)\s*:/i.test(value))
    return true
  if (/\bdata\s*:\s*(?:,|;|[\w.+-]+\/[\w.+-]+[;,])/i.test(value)) return true
  // The actual browser handlers are ononline / onoffline. A status count is
  // not a handler, but its value must be a number, never an expression.
  const attributes = value.replace(/\b(?:online|onsite)\s*=\s*\d+(?:\.\d+)?%?(?=$|[\s,，。])/gi, '')
  if (/\b(?:style|on[a-z]+)\s*=/i.test(attributes)) return true
  return (
    /(?:^|[;\s])(?:color|--[\w-]+)\s*:/i.test(value) ||
    /(?:^|[;\s])(?:background|font|display|position|transform|opacity)\s*:\s*(?:[^;\n]*;|#|[\w-]+\(|(?:inherit|initial|revert|unset|none)\b)/i.test(
      value,
    ) ||
    /\bopacity\s*:\s*[.\d]|\bfont\s*:\s*(?:[\w-]+\s+)*\d+(?:\.\d+)?(?:px|pt|em|rem|%)/i.test(value) ||
    /\bposition\s*:\s*(?:absolute|fixed|static|sticky|relative)\b/i.test(value) ||
    /\bdisplay\s*:\s*(?:block|inline|flex|grid|table|contents|flow-root|list-item)\b/i.test(value)
  )
}

function words(value: unknown, title: boolean) {
  if (
    typeof value !== 'string' ||
    value.length > (title ? 120 : 800) ||
    !/[^\s\p{Default_Ignorable_Code_Point}]/u.test(value) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(value) ||
    (title && /[\r\n\u2028\u2029]/.test(value)) ||
    codeLike(value)
  )
    invalid()
  return value.trim()
}

export function validateRegion(value: unknown): Region {
  const row = fields(value, 2)
  const { kind } = row
  if ((kind === 'title' || kind === 'text') && Object.hasOwn(row, 'text'))
    return { kind, text: words(row.text, kind === 'title') }
  if (kind === 'illustration' && Object.hasOwn(row, 'colors')) {
    const colors = palette(row.colors)
    if (new Set(colors).size !== colors.length) invalid()
    return { kind, colors }
  }
  if (kind === 'chart' && Object.hasOwn(row, 'chart') && (row.chart === 'bars' || row.chart === 'trend'))
    return { kind, chart: row.chart }
  return invalid()
}

export function validateSuggestion(region: Region, value: unknown): Suggestion {
  const source = validateRegion(region)
  const row = fields(value, source.kind === 'chart' ? 3 : 2)
  if (row.kind !== source.kind) invalid()
  if (source.kind === 'chart') {
    const { variant } = row
    if (
      !Object.hasOwn(row, 'color') ||
      !Object.hasOwn(row, 'variant') ||
      (variant !== 'solid' && variant !== 'gradient' && variant !== 'soft')
    )
      invalid()
    return { kind: 'chart', color: color(row.color), variant }
  }
  if (source.kind === 'illustration') {
    if (!Object.hasOwn(row, 'colors')) invalid()
    const colors = palette(row.colors)
    if (colors.length !== source.colors.length) invalid()
    if (colors.some((c, i) => c !== source.colors[i])) return { kind: 'illustration', colors }
  } else {
    if (!Object.hasOwn(row, 'text')) invalid()
    const text = words(row.text, source.kind === 'title')
    const visible = (s: string) => s.normalize().replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    if (visible(text) !== visible(source.text)) return { kind: source.kind, text }
  }
  throw Error('建议与原内容相同，请换个要求重试。')
}

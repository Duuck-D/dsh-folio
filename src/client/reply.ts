import type { Session } from './session.ts'

function composer() {
  const composers = document.querySelectorAll('[data-composer-card]')
  const box = composers.length === 1 ? composers[0] : undefined
  const input = box?.querySelector<HTMLElement>('[data-composer-input],textarea,[contenteditable="true"]')
  const send = Array.from(box?.querySelectorAll<HTMLButtonElement>('button[aria-label]') || []).find(b =>
    /^(发送消息|发送|send(?: message)?|submit)$/i.test(b.ariaLabel?.trim() || ''),
  )
  const attached =
    !!box?.querySelector('[data-attachment-id]') ||
    Array.from(box?.querySelectorAll<HTMLInputElement>('input[type="file"]') ?? []).some(
      field => field.files?.length,
    )
  return { input, send, attached }
}
function contents(input: HTMLElement) {
  if (input instanceof HTMLTextAreaElement || input instanceof HTMLInputElement) return input.value
  // Empty contenteditable fields may contain a placeholder <br>.
  return input.textContent ? input.innerText || input.textContent : ''
}
function write(input: HTMLElement, text: string) {
  input.focus()
  if (input.isContentEditable) {
    const selection = window.getSelection()
    if (!selection?.anchorNode || !input.contains(selection.anchorNode)) selection?.collapse(input, 0)
    // DSH may replace the draft in a microtask. Check its text immediately before clicking Send.
    return document.execCommand('insertText', false, text)
  }
  const proto =
    input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(input, text)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  return contents(input) === text
}
export function replies(session: Session) {
  let timer = 0
  let generation = 0
  const cancel = () => {
    generation++
    clearTimeout(timer)
    timer = 0
  }
  function sendText(text: string) {
    const { input, send, attached } = composer()
    if (!session.snapshot.render || !input || !send || timer || !text.trim() || text.length > 2000) return false
    if (contents(input) || !send.disabled || attached) {
      input.focus()
      return false
    }
    const current = generation
    if (!write(input, text) || current !== generation) return false
    let tries = 0
    function submit() {
      if (current !== generation) return
      timer = 0
      const live = composer()
      if (
        !session.snapshot.render ||
        !input?.isConnected ||
        live.input !== input ||
        live.attached ||
        contents(input) !== text
      )
        return
      if (live.send && !live.send.disabled) live.send.click()
      else if (live.send && ++tries < 10) timer = window.setTimeout(submit, 80)
    }
    timer = window.setTimeout(submit, 80)
    return true
  }
  return { sendText, cancel }
}

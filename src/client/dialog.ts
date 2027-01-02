import * as React from 'react'

export function useDialog(close: () => void) {
  const dialog = React.useRef<HTMLDialogElement>(null)
  const dismiss = React.useRef(close)
  dismiss.current = close
  React.useLayoutEffect(() => {
    const node = dialog.current!
    const origin = document.activeElement
    node.showModal()
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return
      const stack = document.querySelectorAll('dialog[data-folio-dialog][open]')
      if (stack[stack.length - 1] !== node) return
      // The expanded combobox handles Escape on its focused input.
      if (e.target instanceof Element && e.target.matches('[role="combobox"][aria-expanded="true"]')) return
      e.preventDefault()
      e.stopImmediatePropagation()
      dismiss.current()
    }
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('keydown', escape, true)
      node.close()
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true })
    }
  }, [])
  return dialog
}

import * as React from 'react'

interface Props {
  className: string
  id?: string
  label: string
  close: () => void
  children: React.ReactNode
  blockClose?: boolean
}
export function Modal({ className, id, label, close, children, blockClose }: Props) {
  const dialog = React.useRef<HTMLDialogElement>(null)
  const dismiss = React.useRef(() => {})
  dismiss.current = () => {
    if (!blockClose) close()
  }
  React.useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return
      const stack = document.querySelectorAll('dialog[data-folio-dialog][open]')
      if (stack[stack.length - 1] !== node) return
      e.preventDefault()
      e.stopImmediatePropagation()
      dismiss.current()
    }
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('keydown', escape, true)
      node.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      id={id}
      data-folio-dialog=""
      className={'aes-folio ' + className}
      aria-label={label}
      onCancel={event => {
        event.preventDefault()
        dismiss.current()
      }}
      onClick={e => {
        e.stopPropagation()
        if (e.target === dialog.current) dismiss.current()
      }}
    >
      {children}
    </dialog>
  )
}

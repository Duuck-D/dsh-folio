import * as React from 'react'
import { useDialog } from '../client/dialog.ts'

interface Props {
  className: string
  id?: string
  label: string
  close: () => void
  children: React.ReactNode
  blockClose?: boolean
}
export function Modal({ className, id, label, close, children, blockClose }: Props) {
  const dismiss = () => {
    if (!blockClose) close()
  }
  const dialog = useDialog(dismiss)
  return (
    <dialog
      ref={dialog}
      id={id}
      data-folio-dialog=""
      className={'aes-folio ' + className}
      aria-label={label}
      onCancel={event => {
        event.preventDefault()
        dismiss()
      }}
      onClick={e => {
        e.stopPropagation()
        if (e.target === dialog.current) dismiss()
      }}
    >
      {children}
    </dialog>
  )
}

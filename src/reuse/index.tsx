import * as React from 'react'
import { Cover, Icon } from '../client/icon.tsx'
import { newId } from '../client/library.ts'
import type { CardFrame } from '../core/ports.ts'
import type { MaterialProps, ReuseRequest } from '../core/reuse.ts'
import { Editor, type Start } from './editor.tsx'
import { Templates } from './templates.tsx'
import { Quote } from './quote.tsx'
import css from './reuse.css'

type Props = Omit<MaterialProps, 'frame' | 'apply'> & { request: ReuseRequest }
type Overlay = { mode: 'quote' | 'template' | 'shelf'; frame?: CardFrame }
function Material({ overlay, ...props }: MaterialProps & { overlay: Overlay }) {
  const [job] = React.useState(() => new AbortController())
  React.useLayoutEffect(() => () => job.abort(), [job])
  const Content = overlay.mode === 'quote' ? Quote : Templates
  return <Content {...props} frame={overlay.frame} signal={job.signal} />
}
export function Workbench(props: Props) {
  const { request, close } = props
  const { mode, card } = request
  const [start, edit] = React.useState<Start | undefined>(() =>
    mode === 'shelf' && request.template
      ? { template: request.template, id: newId() }
      : card && (mode === 'next' || mode === 'view')
        ? { card, design: request.design, view: mode === 'view', id: newId() }
        : undefined,
  )
  const [overlay, open] = React.useState<Overlay | undefined>(() =>
    (mode === 'shelf' && !request.template) || mode === 'quote' || mode === 'template'
      ? { mode, frame: card?.frame }
      : undefined,
  )
  const dialog = React.useRef<HTMLDialogElement>(null)
  const dismiss = () => (overlay && start ? open(undefined) : close())
  const escape = React.useRef(dismiss)
  escape.current = dismiss
  React.useLayoutEffect(() => {
    const el = dialog.current!
    const origin = document.activeElement
    el.showModal()
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing && !e.defaultPrevented) {
        e.preventDefault()
        e.stopImmediatePropagation()
        escape.current()
      }
    }
    document.addEventListener('keydown', keys, true)
    return () => {
      document.removeEventListener('keydown', keys, true)
      el.close()
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true })
    }
  }, [])
  React.useLayoutEffect(() => {
    const el = dialog.current!
    const focus = overlay
      ? el.querySelector<HTMLElement>('.fm-materials input:not([type=checkbox]),.fm-materials textarea')
      : el.querySelector<HTMLElement>('[data-chart],input[data-row]')
    if (!matchMedia('(pointer:coarse)').matches) focus?.focus({ preventScroll: true })
  }, [overlay, start])
  const label =
    overlay?.mode === 'shelf'
      ? '我的模板'
      : overlay?.mode === 'quote'
        ? '引用此卡'
        : overlay
          ? '保存为模板'
          : start?.template
            ? '套用模板'
            : start?.view
              ? '查看期次'
              : '做下一期'
  return (
    <dialog
      className="vcp-reuse"
      ref={dialog}
      aria-label={label}
      onCancel={e => {
        e.preventDefault()
        dismiss()
      }}
      onClick={e => e.stopPropagation()}
      onKeyDown={e => e.stopPropagation()}
    >
      <style>{css}</style>
      <header className="fr-head">
        <Cover size={23} />
        <strong>{label}</strong>
        {overlay && start && (
          <button type="button" data-reuse="back" onClick={dismiss}>
            返回卡片
          </button>
        )}
        <button
          type="button"
          data-reuse="close"
          aria-label={overlay && start ? '返回编辑器' : '关闭'}
          title={start && !start.view && !overlay ? '关闭编辑器' : '关闭'}
          onClick={dismiss}
        >
          <Icon name="close" size={18} />
        </button>
      </header>
      {start && (
        <div className="fr-editor" hidden={!!overlay}>
          <Editor
            {...props}
            key={start.id}
            start={start}
            next={(card, view) => edit({ card, view, id: newId() })}
            materials={(mode, frame) => open({ mode, frame })}
          />
        </div>
      )}
      {overlay && (
        <Material
          {...props}
          overlay={overlay}
          close={dismiss}
          apply={template => {
            open(undefined)
            edit({ template, id: newId() })
          }}
        />
      )}
    </dialog>
  )
}

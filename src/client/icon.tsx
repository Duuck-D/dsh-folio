import * as React from 'react'
import cover from '../../icon.svg'

const lines = {
  sliders:
    'M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  poster: 'M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6',
  shield: 'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5',
  stack: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  touch:
    'M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1',
  star: 'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
  locate: 'M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10',
  bars: 'M5 19v-7m7 7V4m7 15V9',
  trend: 'm3 17 6-7 4 3 8-9m-6 0h6v6',
  export: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  source: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  preview: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  compare:
    'M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8',
  copy: 'M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2',
  refresh: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  html: 'M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3',
  png: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1',
  expand: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  collapse: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  down: 'm6 9 6 6 6-6',
  next: 'm9 6 6 6-6 6',
  close: 'M6 6l12 12M6 18 18 6',
  play: 'M6 4v16l13-8z',
  stop: 'M5 5h14v14H5z',
  more: 'M5 12h.5M12 12h.5M19 12h.5',
  check: 'm4 12 5 5L20 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6',
  edit: 'm4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
  trash: 'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
  folder: 'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  spark: 'M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4',
}
export function Cover({ size = 30 }: { size?: number }) {
  return <img src={cover} alt="" width={size} height={size} draggable={false} />
}

export type Glyph = keyof typeof lines
export function Icon({ name, size = 16 }: { name: Glyph; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={lines[name]} />
    </svg>
  )
}

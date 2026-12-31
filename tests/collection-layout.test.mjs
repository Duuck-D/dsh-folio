import test from 'node:test'
import assert from 'node:assert/strict'
import { movePosterCard, posterLayout, posterLimit, posterMaxGap } from '../lib/core.js'

test('长图依选择顺序排列，移动同名卡不改变原选择或卡片内容', () => {
  const cards = Object.freeze([1, 3, 2].map(id => Object.freeze({ id, title: '投递量' })))
  const up = movePosterCard(cards, 2, -1)
  assert.deepEqual(
    up.map(c => c.id),
    [1, 2, 3],
  )
  assert.equal(up[1], cards[2])
  assert.deepEqual(
    cards.map(c => c.id),
    [1, 3, 2],
  )
  assert.deepEqual(movePosterCard(up, 1, 1), cards)
  for (const [i, delta] of [
    [0, -1],
    [2, 1],
    [-1, 1],
    [3, -1],
    [1.5, 1],
  ])
    assert.equal(movePosterCard(cards, i, delta), cards)
})

test('长图保留原始比例并居中窄卡，间距只出现在两张卡之间', () => {
  const small = { width: 460, height: 100 }
  const wide = { width: 760, height: 580 }
  const cards = [wide, small, wide]
  assert.deepEqual(posterLayout(cards, 16), {
    width: 1520,
    height: 2584,
    scale: 2,
    slots: [
      { x: 0, y: 0, width: 1520, height: 1160 },
      { x: 300, y: 1192, width: 920, height: 200 },
      { x: 0, y: 1424, width: 1520, height: 1160 },
    ],
  })
  assert.equal(posterLayout(cards, 0).height, 2520)
  assert.equal(posterLayout([small, wide], posterMaxGap).height, 2 * (680 + posterMaxGap))
})

test('长图共用缩放比例，零间距无接缝，单边和面积不超过画布上限', () => {
  for (const cards of [
    Array.from({ length: posterLimit }, (_, i) => ({ width: 760, height: 945 + i })),
    [
      { width: 4389, height: 1051 },
      { width: 4321, height: 1199 },
    ],
    [
      { width: 6773, height: 10 },
      { width: 1122, height: 100 },
    ],
  ]) {
    const { width, height, slots, scale } = posterLayout(cards, 0)
    assert.ok(scale < 2 && scale >= 0.5)
    assert.ok(width <= 8192 && height <= 8192 && width * height <= 16_000_000)
    let y = 0
    for (const [i, slot] of slots.entries()) {
      assert.equal(slot.y, y)
      assert.ok(slot.x >= 0 && slot.x + slot.width <= width)
      assert.ok(Math.abs(slot.height - cards[i].height * scale) < 1)
      y += slot.height
    }
    assert.equal(y, height)
  }
})

test('长图遇到无效尺寸、数量或间距时拒绝输出，不丢卡、不截断', () => {
  const card = { width: 760, height: 600 }
  for (const cards of [[], [card], Array(posterLimit + 1).fill(card)]) {
    assert.throws(() => posterLayout(cards, 0), /请选择/)
  }
  for (const gap of [-1, NaN, 4.5, posterMaxGap + 1])
    assert.throws(() => posterLayout([card, card], gap), /间距/)
  for (const size of [-1, 0, 1.5, 1e20, NaN, Infinity]) {
    for (const key of ['width', 'height'])
      assert.throws(() => posterLayout([card, { ...card, [key]: size }], 0), /尺寸/)
  }
  assert.throws(() => posterLayout([card, { ...card, height: 16000 }], 0), /过大/)
  assert.throws(() => posterLayout([card, { width: 1, height: 10000 }], 0), /缩小/)
})

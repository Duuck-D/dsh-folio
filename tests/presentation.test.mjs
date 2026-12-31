import test from 'node:test'
import assert from 'node:assert/strict'
import { stagePage, stageScale, stageSwipe } from '../lib/core.js'

test('演示逐页、首尾和空格导航，首尾不回绕', () => {
  for (const key of ['ArrowLeft', 'ArrowUp', 'PageUp']) {
    assert.equal(stagePage(key, 0, 12), 0)
    assert.equal(stagePage(key, 7, 12), 6)
  }
  for (const key of ['ArrowRight', 'ArrowDown', 'PageDown', ' ']) {
    assert.equal(stagePage(key, 11, 12), 11)
    assert.equal(stagePage(key, 7, 12), 8)
  }
  assert.equal(stagePage('Home', 4, 12), 0)
  assert.equal(stagePage('End', 3, 12), 11)
  assert.equal(stagePage(' ', 2, 4, false, true), 1)
})

test('演示保留控件空格和浏览器快捷键，不接受失效页码', () => {
  for (const key of ['Enter', 'Tab', 'Escape', 'q']) assert.equal(stagePage(key, 2, 5), undefined)
  assert.equal(stagePage(' ', 2, 5, true), undefined)
  assert.equal(stagePage('ArrowLeft', 2, 5, false, true), undefined)
  for (const args of [
    [-1, 5],
    [5, 5],
    [2.2, 5],
    [0, 0],
    [0, NaN],
    [0, 2.2],
  ])
    assert.equal(stagePage('End', ...args), undefined)
})

test('轻扫有方向和位移门槛，轻点和上下滚动长卡均不翻页', () => {
  assert.equal(stageSwipe(-70, 5, 375), 1)
  assert.equal(stageSwipe(80, -14, 375), -1)
  assert.equal(stageSwipe(-125, 50, 1280), 1)
  for (const args of [
    [35, 2, 320],
    [-30, 0, 400],
    [76, 0, 1280],
    [90, 68, 320],
    [-42, -160, 320],
    [0, 0, 0],
    [100, NaN, 320],
    [100, 0, -1],
    [Infinity, 1, 320],
  ])
    assert.equal(stageSwipe(...args), 0)
})

test('适合窗口时整页等比显示，适合宽度时允许长卡滚动，尺寸异常不放大', () => {
  assert.equal(stageScale(1140, 640, 760, 1280, true), 0.5)
  assert.equal(stageScale(1140, 640, 760, 1280, false), 1.5)
  assert.equal(stageScale(320, 540, 320, 360, true), 1)
  assert.equal(stageScale(2400, 2000, 760, 680, true), 2)
  for (const bad of [0, -1, NaN, Infinity]) {
    assert.equal(stageScale(1140, bad, 760, 560, true), 1)
    assert.equal(stageScale(1140, 640, bad, 560, false), 1)
  }
})

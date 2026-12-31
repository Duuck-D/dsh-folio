import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { nameFor } from '../lib/core.js'

test('导出名避开 Windows 设备名和带扩展名的别名，保留普通标题', () => {
  for (const value of [
    'CON',
    'cOnIn$',
    'CONOUT$',
    'nul.csv',
    'PRN .2',
    'aux',
    'Com1.txt',
    'lPT9',
    'COM¹',
    'Lpt²',
    'lpt³.txt',
  ]) {
    assert.equal(nameFor(value), '_' + value)
  }
  for (const value of ['Console', 'COM10', 'LPT0', 'aux-副本', '报告.定稿', '画页 🐳']) {
    assert.equal(nameFor(value), value)
  }
  assert.equal(nameFor('NUL.本期: 报告'), '_NUL.本期 报告')
  assert.equal(nameFor(' .../\\:*?"<>|  ', '图表'), '图表')
  assert.equal(nameFor('  ', 'nul'), '_nul')
  assert.equal(nameFor('a\u0000b\u001fc\u007fd'), 'a b c d')
  assert.equal(nameFor('  C:\\收件箱/预算:?  ...'), 'C 收件箱 预算')
})

test('长标题截断后不留半个表情、空格或末尾的点', () => {
  const prefix = '长'.repeat(79)
  assert.equal(nameFor(prefix + '🐳!'), prefix)
  assert.equal(nameFor(prefix + '.更多'), prefix)
  assert.equal(nameFor(prefix + ' 之后'), prefix)
  assert.equal(nameFor('🐳'.repeat(50)), '🐳'.repeat(40))
})

test('中文和空格目录里实际写入与读取导出名', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), '画页 导出 '))
  t.after(() => rm(dir, { recursive: true, force: true, maxRetries: 3 }))
  for (const [title, ext] of [
    ['nul.txt', 'html'],
    ['COM1', 'png'],
    ['LPT².数据', 'svg'],
    ['报告 <>. ', 'html'],
  ]) {
    const filename = path.join(dir, nameFor(title) + '.' + ext)
    await writeFile(filename, title, { flag: 'wx' })
    assert.equal(await readFile(filename, 'utf8'), title)
  }
})

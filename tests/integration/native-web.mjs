// Keep this list independent of the optional sidebar and the chat regressions.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const scenarios = [
  ['--link', '--no-reader'],
  ['--no-reader'],
  ['--mixed', '--no-reader'],
  ['--mixed', '--no-reader', '--reverse'],
  ['--actions', '--no-reader'],
]

function run(args) {
  const entry = fileURLToPath(new URL('./dsh.mjs', import.meta.url))
  const name = 'DSH Web ' + args.join(' ')
  console.log(name)
  const child = spawnSync(process.execPath, [entry, ...args], {
    encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'],
  })
  if (child.error) throw child.error
  process.stdout.write(child.stdout)
  assert.equal(child.status, 0, name + ' 未正常完成')
  const lines = child.stdout.trimEnd().split(/\r?\n/)
  for (const view of ['chat', 'toggle', 'history']) {
    assert.equal(lines.filter(line => line.startsWith('✓ ' + view + ' 一张卡片')).length, 1, name + ' ' + view)
  }
  if (args.includes('--link')) assert.ok(lines.some(line => line.startsWith('✓ 通过 DSH CLI 离线安装 dsh-folio ')), name)
  if (args.includes('--mixed')) {
    assert.ok(lines.includes('✓ 卡片前后的 DSH 代码块保留原生控件、换行状态与复制原文'), name)
    const plugin = lines.findIndex(line => line.startsWith('dsh-folio '))
    const markdown = lines.findIndex(line => line.startsWith('dsh-user-markdown '))
    assert.ok(plugin >= 0 && markdown >= 0, name)
    assert.equal(markdown < plugin, args.includes('--reverse'), name + ' 插件顺序不正确')
  }
  assert.equal(lines.at(-1), args.includes('--actions')
    ? '✓ 对话页按钮须手动确认发送，取消或已有草稿时不覆盖也不代发'
    : '✓ 通过 DSH RPC 打开风格库和内置风格副本，退出时不写文件', name)
}

if (import.meta.main) {
  if (process.argv.length > 2) throw new Error('原生 Web 矩阵不接受额外选项')
  for (const args of scenarios) run(args)
  console.log('FOLIO_WEB_NATIVE_PASS=' + scenarios.length)
}

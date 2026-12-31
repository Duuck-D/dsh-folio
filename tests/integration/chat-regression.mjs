// Run independent native chat scenarios from either the checkout or a shipped
// archive. Require each scenario's own terminal assertion as well as exit 0.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const entry = fileURLToPath(new URL('./dsh.mjs', import.meta.url))
const scenarios = [
  ['reference', '@dsh-folio 在 DSH 原生列表中只出现一次'],
  ['translation', '官方翻译组件按需加载'],
  ['post', '小鲸邮局示例'],
  ['compare', '对话 两条回复按标签对齐'],
  ['directory', '对话 侧栏与文件标签共存'],
  ['showcase', '对话视图实测趋势断点'],
  ['studio', '自由设计提示进入模拟请求，对话视图'],
  ['reuse', 'DSH 对话 连续更新'],
  ['collection', 'DSH 对话 解除关联'],
  ['creation', '鼠标点中插画'],
  ['workspace', '工作室打开、刷新、恢复'],
]
for (const [name, result] of scenarios) {
  console.log('DSH Web --' + name + ' --no-reader')
  const child = spawnSync(process.execPath, [entry, '--' + name, '--no-reader'], {
    encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'],
  })
  if (child.error) throw child.error
  process.stdout.write(child.stdout)
  assert.equal(child.status, 0, name + ' 场景未正常完成')
  const lines = child.stdout.trimEnd().split(/\r?\n/)
  assert.deepEqual(
    lines.filter(line => line.startsWith('FOLIO_SHARED_LIBRARY_PASS=')),
    name === 'collection' ? ['FOLIO_SHARED_LIBRARY_PASS=4'] : [],
    name + ' 共享作品库验收记录缺失或重复',
  )
  assert.ok(lines.at(-1).startsWith('✓ ' + result), name + ' 缺少预期结果')
}
console.log('FOLIO_CHAT_PASS=' + scenarios.length)

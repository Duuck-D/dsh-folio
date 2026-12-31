import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

// Resolve through the package exports, as the DSH manager does.
const id = 'dsh-folio'
const title = 'Folio · 画页'
const resource = file => new URL(import.meta.resolve(id + '/' + file))
const readJSON = async file => JSON.parse(await readFile(resource(file), 'utf8'))
const pkg = await readJSON('package.json')

test('DSH registers one consistent package, component and client identity', async () => {
  assert.equal(pkg.name, id)
  assert.equal(pkg.meta.title, title)
  assert.equal(pkg.repository.url, 'git+https://github.com/Duuck-D/dsh-folio.git')
  assert.equal(pkg.homepage, 'https://github.com/Duuck-D/dsh-folio#readme')
  const patch = await readFile(resource('cordis.patch.yml'), 'utf8')
  assert.match(patch, /^\s*- id: dsh-folio$/m)
  assert.match(patch, /^\s*name: 'dsh-folio'$/m)
  assert.equal((await import(id)).name, id)
  const client = await readFile(resource('client'), 'utf8')
  assert.match(client, /__ModuleLoader__\.load\(\{ id: "dsh-folio"/)
  assert.ok(client.includes('"/dsh-folio"'))
  assert.ok(client.includes('dsh.dsh-folio.vault'))
  for (const method of ['get-state', 'set-state', 'vault-read', 'vault-commit'])
    assert.ok(client.includes('"' + method + '"'), method)
  for (const key of ['render', 'aesthetic', 'trusted'])
    assert.equal(client.includes('dsh.dsh-folio.' + key), false, key)
  assert.equal(resource('icon').href, new URL(pkg.icon, resource('package.json')).href)
  const icon = await readFile(resource('icon'))
  assert.ok(icon.length > 0 && icon.length <= 256 * 1024)
  assert.match(icon.toString(), /<svg\b/)
})

for (const lang of ['zh', 'en']) {
  test('DSH can resolve Folio metadata and its local preview in ' + lang, async () => {
    const { meta } = await readJSON('locale/' + lang + '.json')
    assert.equal(meta.title, title)
    assert.ok(meta.description.trim())
    const detail = new URL(meta.detail, resource('package.json'))
    const markdown = await readFile(detail, 'utf8')
    assert.match(markdown, /字体管理/)
    assert.match(markdown, /启用自备字体/)
    const src = markdown.match(/!\[[^\]]+\]\(([^)]+)\)/)?.[1]
    assert.ok(src)
    const picture = await readFile(new URL(src, detail))
    assert.equal(picture.subarray(1, 4).toString(), 'PNG')
  })
}

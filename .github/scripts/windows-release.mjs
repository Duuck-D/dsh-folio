// The bundled --link test makes a copy. Also verify the original, unmodified TGZ
// directory through the profile created by the documented dsh.cmd command.
import assert from 'node:assert/strict'
import { lstat, mkdir, readFile, realpath } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = await realpath(process.env.FOLIO_ROOT)
const fromTgz = file => import(pathToFileURL(path.join(root, file)))
const { resolveDsh } = await fromTgz('scripts/dsh.mjs')
const { fixtureEnv, startWeb } = await fromTgz('tests/integration/runtime.mjs')
const home = process.env.HOME
const env = fixtureEnv(home, 'zh_CN.UTF-8')
assert.equal(env.DSH_HOME, process.env.DSH_HOME)
const profile = path.join(env.DSH_HOME, 'profiles/web')
const pkg = JSON.parse(await readFile(path.join(profile, 'package.json'), 'utf8'))
assert.deepEqual(
  pkg.dsh.profile.bundles.filter(name => name === 'dsh-folio'),
  ['dsh-folio'],
)
const spec = pkg.dependencies['dsh-folio']
assert.match(spec, /^link:/)
const source = spec.slice(5).replace(/^~(?=$|[\\/])/, () => home)
assert.equal(await realpath(path.resolve(profile, source)), root)
const installed = path.join(profile, 'node_modules/dsh-folio')
assert.ok((await lstat(installed)).isSymbolicLink(), 'Expected a directory link to the TGZ')
assert.equal(await realpath(installed), root)

await mkdir(env.TMPDIR, { recursive: true })
const host = await startWeb(await resolveDsh(), home, env)
try {
  // Keep the single-use URL and login cookie out of the logs.
  const { origin } = new URL(host.url)
  const signal = AbortSignal.timeout(15000)
  const login = await fetch(host.url, { redirect: 'manual', signal })
  const cookie = login.headers
    .getSetCookie()
    .map(c => c.split(';')[0])
    .join('; ')
  assert.ok(cookie, 'Missing DSH Web login cookie')
  const response = await fetch(origin + '/dsh-folio/get-state', {
    signal,
    redirect: 'error',
    method: 'POST',
    headers: { origin, cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId: 'release', method: 'get-state', payload: {} }),
  })
  assert.equal(response.status, 200)
  const { result } = await response.json()
  assert.equal(result?.value?.hostVersion, process.env.RELEASE_TAG.slice(1))
  console.log('DSH Web loaded dsh-folio', result.value.hostVersion, 'from', root)
} finally {
  await host.stop()
}

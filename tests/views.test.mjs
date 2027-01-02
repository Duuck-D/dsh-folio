import assert from 'node:assert/strict'
import test from 'node:test'

// Run against the distributed modules, including the extracted package where
// neither React nor the source tree needs to be present.
test('optional views use the client that instantiated them, even with a cached module', async () => {
  const views = {
    collection: 'Workbench',
    reuse: 'Workbench',
    revision: 'Editor',
    directory: 'Directory',
    studio: 'Studio',
  }
  const props = { current: {}, request: {}, selection: { registry: {}, library: {} } }
  for (const [name, entry] of Object.entries(views)) {
    const { default: factory } = await import('../assets/vendor/folio-' + name + '.js')
    function connect() {
      const reachedHook = new Error(name)
      const hook = () => {
        throw reachedHook
      }
      const dependencies = new Map([
        ['react', { useState: hook, useSyncExternalStore: hook }],
        ['folio:registry', { fingerprint: String }],
        ['folio:assets', {}],
        ['folio:library', {}],
        ['folio:vault', {}],
        ['folio:icon', {}],
      ])
      const requested = new Set()
      const view = factory(id => {
        assert.ok(dependencies.has(id), name + ' requested ' + id)
        requested.add(id)
        return dependencies.get(id)
      })[entry]
      assert.ok(requested.has('folio:icon'), name + ' should reuse client icons')
      return () => assert.throws(() => view(props), error => error === reachedHook)
    }
    const first = connect()
    const second = connect()
    first()
    second()
    first()
  }
})

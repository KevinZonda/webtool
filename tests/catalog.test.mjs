import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { categories, resolvePage, tools } from '../src/catalog.ts'

test('each tool has a unique route, a category and an icon', () => {
  for (const tool of tools) {
    assert.ok(!Object.hasOwn(categories, tool.id))
    assert.ok(Object.hasOwn(categories, tool.category))
    assert.equal(resolvePage('#' + tool.id).tool, tool)
    assert.ok(existsSync(new URL('../public/' + tool.id + '.svg', import.meta.url)), tool.id)
  }
  assert.equal(resolvePage('#writing').category, 'writing')
  assert.equal(resolvePage('#unknown').category, 'all')
})

test('only visited tools with an explicit keepMounted flag retain their state', () => {
  const home = resolvePage('')
  assert.deepEqual(home.retained, [])
  const password = resolvePage('#password', home.retained)
  const jwt = resolvePage('#jwt', password.retained)
  const back = resolvePage('#password', jwt.retained)
  assert.deepEqual(back.retained, ['password'])
  const base64 = resolvePage('#base64', back.retained)
  assert.deepEqual(resolvePage('#all', base64.retained).retained, ['password', 'base64'])
  assert.deepEqual(home.retained, [])
})

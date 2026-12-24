import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults, formatUuid, generateIds, maxCount, maxLength, minLength } from '../src/tools/uuid/uuid.ts'

test('generates canonical UUIDs with the requested version and variant', () => {
  for (const mode of ['v4', 'v7']) {
    const before = Date.now()
    const ids = generateIds({ ...defaults, mode, count: maxCount })
    const after = Date.now()
    assert.equal(ids.length, maxCount)
    assert.equal(new Set(ids).size, ids.length)
    for (const id of ids) {
      assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-[47][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
      assert.equal(id[14], mode[1])
      if (mode === 'v7') {
        const timestamp = parseInt(id.replaceAll('-', '').slice(0, 12), 16)
        assert.ok(timestamp >= before && timestamp <= after)
      }
    }
    if (mode === 'v7') assert.deepEqual(ids, [...ids].sort())
  }
})

test('formatting changes only UUID case and hyphens', () => {
  const [id] = generateIds(defaults)
  assert.equal(formatUuid(id, []), id)
  assert.equal(formatUuid(id, ['upper']), id.toUpperCase())
  assert.equal(formatUuid(id, ['upper', 'compact']), id.toUpperCase().replaceAll('-', ''))
})

test('random IDs use the URL-safe alphabet at the requested length', () => {
  for (const length of [minLength, defaults.length, maxLength]) {
    const ids = generateIds({ mode: 'random', length, count: 10 })
    assert.equal(ids.length, 10)
    for (const id of ids) {
      assert.equal(id.length, length)
      assert.match(id, /^[a-zA-Z0-9_-]+$/)
    }
  }
})

test('rejects invalid batch sizes and ID lengths', () => {
  for (const count of [0, 1.5, maxCount + 1]) assert.throws(() => generateIds({ ...defaults, count }), RangeError)
  for (const length of [minLength - 1, 6.5, maxLength + 1]) {
    assert.throws(() => generateIds({ ...defaults, mode: 'random', length }), RangeError)
  }
})

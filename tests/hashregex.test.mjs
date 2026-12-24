import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { hashData } from '../src/tools/hash/hash.ts'
import { evaluateRegex } from '../src/tools/regex/regex.ts'

test('digest UTF-8 text, empty and multi-chunk files against the platform implementation', async () => {
  for (const data of ['你好！\n😀', new Blob(), new Blob([new Uint8Array(1048576), 'a'])]) {
    const results = await hashData(data)
    const bytes = typeof data === 'string' ? data : new Uint8Array(await data.arrayBuffer())
    assert.deepEqual(results.map(({ name }) => name), ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'])
    for (const { name, value } of results) {
      assert.equal(value, createHash(name.toLowerCase().replace('-', '')).update(bytes).digest('hex'))
    }
  }
})

test('cancelling file processing prevents stale results', async () => {
  const controller = new AbortController()
  await assert.rejects(hashData(new Blob(['a']), controller.signal, () => controller.abort()), { name: 'AbortError' })
})

test('regex supports optional and named captures, replacements, and flags', () => {
  const request = { pattern: '(?<letter>a)(b)?', flags: 'gi', text: 'ab A', replacement: '$2-$<letter>' }
  const result = evaluateRegex(request)
  assert.equal(result.output, 'b-a -A')
  assert.deepEqual(result.matches[1], { start: 3, end: 4, groups: { 1: 'A', 2: undefined, letter: 'A' } })
  assert.equal(evaluateRegex({ ...request, flags: '', replacement: '' }).output, ' A')
  assert.equal(evaluateRegex({ ...request, pattern: 'foo' }).matches.length, 0)
})

test('regex advances after zero-width matches and rejects invalid or oversized output', () => {
  const request = { pattern: '(?=.)', flags: 'gu', text: '😀🚀!' }
  assert.deepEqual(evaluateRegex(request).matches.map(m => m.start), [0, 2, 4])
  assert.ok(evaluateRegex({ ...request, pattern: '[' }).error)
  assert.ok(evaluateRegex({ ...request, text: 'x'.repeat(3000) }).error)
  assert.ok(evaluateRegex({ ...request, text: 'x'.repeat(1000), replacement: 'x'.repeat(5000) }).error)
})

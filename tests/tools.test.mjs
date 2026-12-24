import test from 'node:test'
import assert from 'node:assert/strict'
import { encode, decode } from '../src/utils/base64.ts'
import { defaults, generate, groups, maxLength, minLength, similar } from '../src/tools/password/password.ts'

test('every selected character class is represented, and only allowed characters occur', () => {
  for (let mask = 1; mask < 2 ** groups.length; mask++) {
    const selected = groups.filter((_, i) => mask & (1 << i))
    const types = selected.map(g => g.value)
    for (const excludeSimilar of [false, true]) {
      for (const length of [minLength, defaults.length, maxLength]) {
        const { value } = generate({ length, types, excludeSimilar })
        assert.equal(value.length, length)
        for (const group of selected) assert.ok([...value].some(c => group.chars.includes(c)))
        for (const c of value) {
          assert.ok(selected.some(group => group.chars.includes(c)))
          if (excludeSimilar) assert.ok(!similar.includes(c))
        }
      }
    }
  }
})

test('rejects impossible settings', () => {
  for (const length of [minLength - 1, maxLength + 1, 4.5, NaN]) {
    assert.throws(() => generate({ ...defaults, length }), RangeError)
  }
  assert.throws(() => generate({ ...defaults, types: [] }), RangeError)
})

test('Base64 encodes UTF-8 and preserves all whitespace and Unicode on round trips', () => {
  for (const text of ['', 'f', 'fo', 'foo', '中文😄', '\uFEFF A\r\nB\0 ', 'a📚'.repeat(30000)]) {
    const expected = Buffer.from(text).toString('base64')
    assert.equal(encode(text), expected)
    assert.equal(decode(expected), text)
  }
})

test('decodes wrapped, unpadded and URL-safe Base64', () => {
  assert.equal(decode(' SG\nV s bG8\t'), 'Hello')
  assert.equal(decode('8J-YgA'), '😀')
  assert.equal(decode('Pz8_'), '???')
})

test('reports invalid Base64 and non-UTF-8 separately', () => {
  for (const text of ['A', '??', 'xyz===', 'a=b=c']) assert.throws(() => decode(text), /格式/)
  assert.throws(() => decode('/w=='), /UTF-8/)
})

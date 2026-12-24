import assert from 'node:assert/strict'
import test from 'node:test'
import { convertMarkup } from '../src/tools/yaml/yaml.ts'

test('JSON and YAML keep nested types, Unicode, integer precision and special keys', () => {
  const json = '{"__proto__":true,"items":["你好🌱","false","a\\nb",null,3.25,{"n":9007199254740993}]}'
  const yaml = convertMarkup(json, 'JSON')
  assert.match(yaml, /n: 9007199254740993/)
  assert.match(yaml, /"false"/)
  const result = convertMarkup(yaml, 'YAML')
  assert.deepEqual(JSON.parse(result), JSON.parse(json))
  assert.match(result, /9007199254740993/)
})

test('YAML resolves aliases, supports primitive roots and clears empty results', () => {
  const result = convertMarkup('a: &a [1, 2]\nb: *a', 'YAML')
  assert.deepEqual(JSON.parse(result), { a: [1, 2], b: [1, 2] })
  assert.equal(convertMarkup('false', 'YAML'), 'false')
  assert.equal(convertMarkup('  ', 'JSON'), '')
})

test('strict JSON, duplicate keys, invalid and incompatible YAML are reported', () => {
  assert.throws(() => convertMarkup('{a: 1}', 'JSON'), /JSON/)
  assert.throws(() => convertMarkup('{"a":1,"a":2}', 'JSON'), /重复/)
  assert.throws(() => convertMarkup('bad: [', 'YAML'), /格式/)
  assert.throws(() => convertMarkup('a: .nan', 'YAML'), /NaN/)
  assert.throws(() => convertMarkup('a: &a [*a]', 'YAML'), /循环/)
  assert.throws(() => convertMarkup('a: *missing', 'YAML'), /别名/)
  assert.throws(() => convertMarkup('1: value', 'YAML'), /字符串键/)
})

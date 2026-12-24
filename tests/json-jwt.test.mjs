import test from 'node:test'
import assert from 'node:assert/strict'
import { formatJson } from '../src/utils/json.ts'
import { decodeJwt } from '../src/tools/jwt/jwt.ts'

test('JSON indentation matches standard formatting for strings, primitives and containers', () => {
  const values = [false, null, 12, 'a"b\\c\n, : [ ]', [[], {}, { a: true, b: ['中文😀', 2] }]]
  for (const value of values) {
    for (const indent of ['  ', '    ', '\t', '']) {
      assert.equal(formatJson(JSON.stringify(value), indent), JSON.stringify(value, null, indent))
    }
  }
})

test('JSON changes whitespace only, retaining exact numeric tokens and repeated keys', () => {
  const input = String.raw`{"2":1e+006,"1":-0,"n":9007199254740993,"n":1.2300,"text":"a  b\u0061","empty":[   {   } ]}`
  const pretty = formatJson(input)
  assert.equal(formatJson(pretty, ''), input.replace('[   {   } ]', '[{}]'))
  assert.equal(formatJson(pretty), pretty)
})

test('invalid JSON and excessive output give an error', () => {
  for (const input of ['[1,]', '{key:0}', 'false true', '// comment', '']) {
    assert.throws(() => formatJson(input), /JSON 格式有误/)
  }
  assert.throws(() => formatJson('['.repeat(4000) + ']'.repeat(4000)), /输出过大/)
})

const part = text => Buffer.from(text).toString('base64url')
const header = part('{"typ":"JWT","alg":"example"}')
const payload = part('{"user":"中文😀","id":9007199254740993,"iat":0,"exp":1700000000,"nbf":5}')

test('JWT handles a Bearer prefix, UTF-8, exact IDs, signatures and time claims', () => {
  const jwt = decodeJwt(`  bearer ${header}.${payload}.ab-_  `)
  assert.equal(JSON.parse(jwt.header).typ, 'JWT')
  assert.equal(JSON.parse(jwt.payload).user, '中文😀')
  assert.match(jwt.payload, /9007199254740993/)
  assert.equal(jwt.signature, 'ab-_')
  assert.deepEqual(jwt.times.map(({key, date}) => [key, date.getTime()]),
    [['iat', 0], ['nbf', 5000], ['exp', 1700000000000]])
})

test('JWT handles empty signature and ignores non-numeric or invalid dates', () => {
  const jwt = decodeJwt(`${part('{"alg":"none"}')}.${part('{"exp":"no","iat":1e90}')}.`)
  assert.equal(jwt.signature, '')
  assert.deepEqual(jwt.times, [])
})

test('JWT identifies malformed parts and unsupported encrypted inputs', () => {
  assert.throws(() => decodeJwt('a.b'), /三段式/)
  assert.throws(() => decodeJwt('a.b.c.d.e'), /JWE/)
  assert.throws(() => decodeJwt(`!.${payload}.`), /Header/)
  assert.throws(() => decodeJwt(`${header}.AA.`), /Payload/)
  assert.throws(() => decodeJwt(`${header}.${part('[]')}.`), /JSON 对象/)
  assert.throws(() => decodeJwt(`${header}.${payload}.@@`), /签名/)
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { convertUnicode } from '../src/tools/unicode/unicode.ts'
import { convertUrl, parseQuery } from '../src/tools/url/url.ts'

test('URL component, full URL, and form modes apply different escaping rules', () => {
  for (const format of ['component', 'url', 'form']) {
    const original = 'https://例子.com/✨?q=+ &f=%#fragment'
    assert.equal(convertUrl(convertUrl(original, format, false), format, true), original)
  }
  assert.equal(convertUrl('a/b?c=3&d', 'component', false), 'a%2Fb%3Fc%3D3%26d')
  assert.equal(convertUrl('/query?a=b c', 'url', false), '/query?a=b%20c')
  assert.equal(convertUrl('a+ b', 'form', false), 'a%2B+b')
  assert.equal(convertUrl('a+b', 'component', true), 'a+b')
  assert.throws(() => convertUrl('%C1', 'component', true), /无法解码/)
})

test('query parameters retain duplicate values, empty fields and encoded delimiters', () => {
  const query = 'q=a+b&q=%E4%B8%AD&k&v=&=empty&a=b%26c=d'
  const expected = { q: ['a b', '中'], k: '', v: '', '': 'empty', a: 'b&c=d' }
  for (const prefix of ['https://example.com/p?', '?', '']) {
    assert.deepEqual(parseQuery(prefix + query + '#section'), expected)
  }
  assert.deepEqual(parseQuery('next=/b?x=42'), { next: '/b?x=42' })
  assert.deepEqual(parseQuery('https://example.com/#hash?x'), {})
  assert.deepEqual(parseQuery('__proto__=abc'), { ['__proto__']: 'abc' })
  assert.throws(() => parseQuery('a=%ZZ'), /百分号/)
})

test('Unicode round trips preserve supplementary planes, a leading BOM, NUL and literal escapes', () => {
  const text = '\uFEFF你好😄\0\n\\u0022'
  for (const format of ['escape', 'points', 'hex']) {
    const encoded = convertUnicode(text, 'text', format)
    assert.equal(convertUnicode(encoded, format, 'text'), text)
  }
  assert.equal(convertUnicode('😀', 'text', 'escape'), '\\uD83D\\uDE00')
  assert.equal(convertUnicode('U+4E2D U+1F600', 'points', 'hex'), 'E4 B8 AD F0 9F 98 80')
  assert.equal(convertUnicode('汉\\u{1F600}', 'escape', 'text'), '汉😀')
  for (const input of ['E4B8AD', '0xe4 0xb8 0xad', '\\xe4\\xb8\\xad']) {
    assert.equal(convertUnicode(input, 'hex', 'points'), 'U+4E2D')
  }
})

test('Unicode rejects invalid scalars, malformed escapes and broken byte sequences', () => {
  for (const [format, input] of [
    ['hex', 'C0AF'], ['hex', 'E4B8A'], ['hex', 'oops'], ['escape', '\\uXYZ'],
    ['escape', '\\uD800'], ['points', 'U+110000'], ['points', 'U+D800'],
  ]) assert.throws(() => convertUnicode(input, format, 'text'))
})

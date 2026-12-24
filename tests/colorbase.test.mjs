import test from 'node:test'
import assert from 'node:assert/strict'
import { parseInteger, bases } from '../src/tools/radix/radix.ts'
import { convertColor } from '../src/tools/color/color.ts'

test('base conversion preserves very large signed integers and handles prefixed notation', () => {
  const number = (1n << 1400n) + 987654321n
  for (const base of bases) {
    for (const n of [0n, number, -number]) assert.equal(parseInteger(n.toString(base), base), n)
  }
  assert.equal(parseInteger('  -0xFF ', 16), -255n)
  assert.equal(parseInteger('+0B0110', 2), 6n)
  assert.equal(parseInteger('0o37', 8), 31n)
  assert.equal(parseInteger('00009', 10), 9n)
  assert.equal(parseInteger('0B', 16), 11n)
})

test('malformed integers and out-of-base digits are rejected', () => {
  for (const [text, base] of [['', 2], ['0x', 16], ['-0b2', 2], ['08', 8], ['2.5', 10], ['0xF', 10], ['- 1', 10]]) {
    assert.equal(parseInteger(text, base), null)
  }
})

test('RGB, hue models and short HEX can be parsed and rendered', () => {
  assert.deepEqual(convertColor('#f00', 'HEX'), {
    HEX: '#FF0000', RGB: 'rgb(255, 0, 0)', HSL: 'hsl(0, 100%, 50%)', HSV: 'hsv(0, 100%, 100%)',
  })
  assert.equal(convertColor('hsl(-120deg 100% 50%)', 'HSL').HEX, '#0000FF')
  assert.equal(convertColor('120,100,100', 'HSV').HEX, '#00FF00')
  assert.equal(convertColor('rgb(100% 50% 0%)', 'RGB').HEX, '#FF8000')
  assert.equal(convertColor('00f', 'HEX').HEX, '#0000FF')
  assert.equal(convertColor('360, 0%, 0%', 'HSL').HEX, '#000000')
})

test('all hue sectors, achromatic colors and boundaries survive round trips', () => {
  for (const sample of ['000000', 'FFFFFF', '808080', 'F00000', '654321', '62F1AC', 'B075F1', 'F9AAE2', 'FF00FF', '01FE02', '0602BC', '019FC3', '141A75']) {
    const converted = convertColor(sample, 'HEX')
    for (const [format, value] of Object.entries(converted)) assert.equal(convertColor(value, format).HEX, '#' + sample)
  }
})

test('invalid colors are rejected without partial parse', () => {
  for (const [value, format] of [['#00000', 'HEX'], ['0, ,0', 'RGB'], ['rgb(256,0,0)', 'RGB'], ['0 100 101', 'HSV'], ['rgb(3,0,4)', 'HSL'], ['0deg 0 100%', 'RGB']]) {
    assert.equal(convertColor(value, format), null)
  }
})

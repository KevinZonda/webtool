import test from 'node:test'
import assert from 'node:assert/strict'
import { markdown } from '../src/tools/markdown/markdown.ts'

const parse = source => markdown.parse(source, { async: false })

test('inline math preserves subscripts and works beside Chinese and Markdown emphasis', () => {
  const html = parse('已知$x_1+x_2$，**则** \\(y^2\\)。')
  assert.equal(html.match(/<math /g).length, 2)
  assert.equal(html.match(/<msub>/g).length, 2)
  assert.match(html, /<strong>则<\/strong>/)
  assert.match(html, /<msup>/)
  assert.doesNotMatch(html, /display="block"/)
})

test('display formulas work across lines without blank paragraphs or extra scripts', () => {
  const html = parse('前文\n$$\n\\frac{x}{y}\n$$\n后文\n\\[\n\\sqrt{2}\n\\]')
  assert.equal(html.match(/display="block"/g).length, 2)
  assert.match(html, /<mfrac>/)
  assert.match(html, /<msqrt>/)
  assert.match(html, /<p>后文<\/p>/)
  assert.doesNotMatch(html, /<script|<link/)
})

test('two display expressions on the same line remain separate', () => {
  const html = parse('$$x$$ 与 $$y$$')
  assert.equal(html.match(/display="block"/g).length, 2)
  assert.match(html, /<\/math> 与 <math/)
})

test('literal dollars, prices, inline code and ordinary fences stay literal', () => {
  const html = parse('价格 $5–$10 和 $12.99。\\$x\\$。\n\n' + '\x60$x$\x60\n\n~~~js\n$$y$$\n~~~')
  assert.doesNotMatch(html, /<math/)
  assert.ok(html.includes('价格 $5–$10 和 $12.99。$x$。'))
  assert.ok(html.includes('<code>$x$</code>'))
  assert.ok(html.includes('$$y$$'))
})

test('math fences opt into display math, including matrices', () => {
  const html = parse('~~~math\n\\begin{pmatrix}a & b \\\\ c & d\\end{pmatrix}\n~~~')
  assert.match(html, /display="block"/)
  assert.match(html, /<mtable/)
  assert.equal(html.match(/<mtr>/g).length, 2)
})

test('malformed and untrusted formulas show escaped source and other math still renders', () => {
  const html = parse('$\\frac{a}{$ $\\href{https://example.com}{<img>}$ $a^2$')
  assert.ok(html.includes('<code>$\\frac{a}{$</code>'))
  assert.ok(html.includes('&lt;img&gt;'))
  assert.doesNotMatch(html, /<img|<a /)
  assert.match(html, /<msup>/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { renderFormula } from '../src/tools/latex/latex.ts'

for (const engine of ['MathJax', 'KaTeX']) {
  const render = (source, white = false) => renderFormula({ source, engine, white })

  test(engine + ' renders standalone SVG for bare and delimited formulas', () => {
    const formula = '\\frac{a}{b} + \\sqrt{x}'
    const image = render(formula)
    assert.match(image.svg, /^<svg .*xmlns="http:\/\/www.w3.org\/2000\/svg"/)
    assert.match(image.svg, /<path /)
    assert.doesNotMatch(image.svg, /<text|href=|<style|<script|foreignObject|<math|data-/)
    for (const [open, close] of [['$', '$'], ['$$', '$$'], ['\\(', '\\)'], ['\\[', '\\]']]) {
      assert.deepEqual(render('  ' + open + formula + close + '\n'), image)
    }
  })

  test(engine + ' preserves math environments, color and Chinese text', () => {
    const matrix = render('\\begin{pmatrix}a & b \\\\ c & d\\end{pmatrix}')
    assert.ok(matrix.height > render('a').height)
    const { svg } = render('\\color{red}\\text{中文}')
    assert.match(svg, /fill="red"/)
    assert.match(svg, />中文<\/text>/)
  })

  test(engine + ' adds a white background without changing image dimensions', () => {
    const { svg, width, height } = render('x', true)
    const transparent = render('x')
    assert.match(svg, /<rect [^>]*fill="white"/)
    assert.doesNotMatch(transparent.svg, /<rect/)
    assert.equal(width, transparent.width)
    assert.equal(height, transparent.height)
    const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
    assert.ok(Math.abs(w / h - width / height) < 1e-10)
  })

  test(engine + ' rejects incomplete, empty, oversized and linked content', () => {
    for (const source of ['\\frac{a}{', '$$  $$', 'x'.repeat(5001), '\\href{https://example.com}{x}']) {
      assert.throws(() => render(source))
    }
  })

  test(engine + ' isolates macros between previews', () => {
    assert.match(render('\\newcommand{\\localvar}{x}\\localvar').svg, /<path /)
    assert.throws(() => render('\\localvar'))
  })
}

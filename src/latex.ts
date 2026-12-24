import { mathjax } from '@mathjax/src/js/mathjax.js'
import { TeX } from '@mathjax/src/js/input/tex.js'
import { MathML } from '@mathjax/src/js/input/mathml.js'
import { SVG } from '@mathjax/src/js/output/svg.js'
import { MathJaxTexFont } from '@mathjax/mathjax-tex-font/js/svg.js'
import { liteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js'
import { LiteElement } from '@mathjax/src/js/adaptors/lite/Element.js'
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js'
import '@mathjax/src/js/input/tex/ams/AmsConfiguration.js'
import '@mathjax/src/js/input/tex/color/ColorConfiguration.js'
import '@mathjax/src/js/input/tex/boldsymbol/BoldsymbolConfiguration.js'
import '@mathjax/src/js/input/tex/newcommand/NewcommandConfiguration.js'
import katex from 'katex'

const adaptor = liteAdaptor()
RegisterHTMLHandler(adaptor)

export type FormulaRequest = { source: string, engine: 'MathJax' | 'KaTeX', white: boolean }
export type FormulaImage = { svg: string, width: number, height: number }
export type FormulaResponse = FormulaImage | { error: string }

function stripDelimiters(source: string) {
  const text = source.trim()
  for (const [open, close] of [['$$', '$$'], ['$', '$'], ['\\[', '\\]'], ['\\(', '\\)']]) {
    if (text.startsWith(open) && text.endsWith(close) && text.length >= open.length + close.length) {
      return text.slice(open.length, -close.length).trim()
    }
  }
  return text
}

// Keep standalone vector graphics only. Drop renderer metadata and any
// attributes that would let the downloaded SVG reference external resources.
const shapes = new Set(['svg', 'g', 'path', 'rect', 'line', 'polygon', 'polyline', 'circle', 'ellipse', 'text'])
const attributes = new Set([
  'd', 'transform', 'x', 'y', 'width', 'height', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'rx', 'ry', 'r',
  'points', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray',
  'font-size', 'font-family', 'font-style', 'font-weight', 'text-anchor', 'viewBox', 'preserveAspectRatio',
])

function clean(node: LiteElement) {
  if (!shapes.has(node.kind)) throw new Error('公式含有不支持的图形或链接。')
  for (const { name, value } of adaptor.allAttributes(node)) {
    if (!attributes.has(name)) adaptor.removeAttribute(node, name)
    else if ((name === 'fill' || name === 'stroke') && !/^(?:[a-z]+|#[a-f\d]{3,8}|rgba?\([\d.,% ]+\))$/i.test(value)) {
      throw new Error('请使用颜色名称或十六进制色值。')
    }
  }
  for (const child of node.children) if (child instanceof LiteElement) clean(child)
}

export function renderFormula({ source, engine, white }: FormulaRequest): FormulaImage {
  const text = stripDelimiters(source)
  if (!text) throw new Error('请输入公式。')
  if (text.length > 5000) throw new Error('公式超过 5,000 个字符，请分段导出。')

  // A fresh parser keeps user-defined macros local to this expression.
  const useKatex = engine === 'KaTeX'
  let input = text
  if (useKatex) {
    const markup = katex.renderToString(text, {
      output: 'mathml', displayMode: true, strict: 'ignore', maxSize: 50, maxExpand: 1000,
      trust: () => { throw new Error('不支持外部资源或 HTML 命令。') },
    })
    input = markup.slice(markup.indexOf('<math '), markup.lastIndexOf('</math>') + 7)
  }
  const parser = useKatex ? new MathML() : new TeX({
    packages: ['base', 'ams', 'color', 'boldsymbol', 'newcommand'],
    formatError: (_parser: unknown, e: Error) => { throw new Error(e.message) },
  })
  const doc = mathjax.document('', {
    InputJax: parser,
    OutputJax: new SVG({ fontData: MathJaxTexFont, fontCache: 'none' }),
  })
  const container = doc.convert(input, { format: useKatex ? 'MathML' : 'TeX', display: true })
  const svg = adaptor.tags(container, 'svg')[0]
  if (!svg || adaptor.tags(container, 'mjx-merror').length) throw new Error('无法渲染该公式。')
  clean(svg)

  // MathJax uses 1,000 viewBox units per em. Supply absolute dimensions
  // so document editors and the PNG rasterizer agree on the image size.
  const [x, y, w, h] = String(adaptor.getAttribute(svg, 'viewBox')).split(/\s+/).map(Number)
  const pad = 350
  const unitsPerPixel = 1000 / 36
  const width = Math.ceil((w + 2 * pad) / unitsPerPixel)
  const height = Math.ceil((h + 2 * pad) / unitsPerPixel)
  if (![x, y, width, height].every(Number.isFinite) || w <= 0 || h <= 0 || Math.max(width, height) > 16384) {
    throw new Error('公式尺寸无效或过大，请缩短或拆分公式。')
  }
  adaptor.setAttribute(svg, 'xmlns', 'http://www.w3.org/2000/svg')
  adaptor.setAttribute(svg, 'width', width)
  adaptor.setAttribute(svg, 'height', height)
  // Match the rounded viewport ratio so white exports have no transparent edges.
  const boxWidth = width * unitsPerPixel
  const boxHeight = height * unitsPerPixel
  const left = x - (boxWidth - w) / 2
  const top = y - (boxHeight - h) / 2
  adaptor.setAttribute(svg, 'viewBox', [left, top, boxWidth, boxHeight].join(' '))
  if (white) {
    const background = adaptor.node('rect', { x: left, y: top, width: boxWidth, height: boxHeight, fill: 'white' })
    adaptor.insert(background, svg.children[0])
  }
  return { svg: adaptor.outerHTML(svg), width, height }
}

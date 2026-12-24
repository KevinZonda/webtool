import { Marked } from 'marked'
import { renderMathML } from '../../utils/mathml.ts'

function escapeText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function formula(source: string, display: boolean, raw: string) {
  try {
    return renderMathML(source.trim(), display)
  } catch {
    // Keep malformed expressions readable without losing the rest of the document.
    return '<code>' + escapeText(raw.trim()) + '</code>'
  }
}

const displayMath = /^(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\])/

// Tokenize before Markdown interprets underscores, escapes and other TeX syntax.
// Marked handles code spans, fences and escaped dollars before their contents.
export const markdown = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escapeText(text),
    image: ({ text }) => '[图片：' + escapeText(text || '未命名') + ']',
    code: ({ lang, text, raw }) => lang === 'math' ? formula(text, true, raw) : false,
  },
  extensions: [
    {
      name: 'blockMath',
      level: 'block',
      start: src => {
        const index = src.search(/\n {0,3}(?:\$\$|\\\[)/)
        if (index >= 0) return index + 1
      },
      tokenizer(src) {
        const indent = /^ {0,3}/.exec(src)![0]
        const match = displayMath.exec(src.slice(indent.length))
        if (!match) return
        const raw = indent + match[0]
        // With trailing text, let the inline tokenizer handle each expression.
        const end = /^[ \t]*(?:\n|$)/.exec(src.slice(raw.length))
        if (end) return { type: 'blockMath', raw: raw + end[0], text: match[1] ?? match[2] }
      },
      renderer: token => formula(token.text, true, token.raw) + '\n',
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start: src => src.search(/\$|\\\(|\\\[/),
      tokenizer(src) {
        // Keep spaces outside single dollars and avoid matching prices like $5–$10.
        const match = /^\$(?![\s$])((?:\\.|[^$\\\n])+?)(?<!\s)\$(?!\d)/.exec(src)
          ?? /^\\\(((?:\\.|[^\\\n])+?)\\\)/.exec(src)
        if (match) return { type: 'inlineMath', raw: match[0], text: match[1] }
        const display = displayMath.exec(src)
        if (display) return { type: 'inlineMath', raw: display[0], text: display[1] ?? display[2], display: true }
      },
      renderer: token => formula(token.text, !!token.display, token.raw),
    },
  ],
})

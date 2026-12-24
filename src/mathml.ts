import katex from 'katex'

// Use the same KaTeX options in Markdown and the standalone formula tool.
export function renderMathML(source: string, displayMode: boolean) {
  if (source.length > 5000) throw new Error('公式超过 5,000 个字符，请分段导出。')
  const markup = katex.renderToString(source, {
    output: 'mathml', displayMode, strict: 'ignore', maxSize: 50, maxExpand: 1000,
    trust: () => { throw new Error('不支持外部资源或 HTML 命令。') },
  })
  return markup.slice(markup.indexOf('<math '), markup.lastIndexOf('</math>') + 7)
}

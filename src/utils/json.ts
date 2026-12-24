// Only rewrite whitespace. A JSON.parse/stringify round trip can round large
// integers, reorder numeric keys and collapse duplicate properties.
export function formatJson(input: string, indent = '  ') {
  try {
    JSON.parse(input)
  } catch (error) {
    const position = /line (\d+) column (\d+)/i.exec((error as Error).message)
    const location = position ? `（第 ${position[1]} 行，第 ${position[2]} 列）` : ''
    throw new Error(`JSON 格式有误${location}，请检查引号、逗号和括号。`)
  }

  const tokens = /"(?:[^"\\]|\\.)*"|\{\s*\}|\[\s*\]|[{}\[\],:]|[^"{}\[\],:\s]+/g
  let depth = 0
  let output = ''
  const newline = () => indent ? '\n' + indent.repeat(depth) : ''
  for (const [token] of input.matchAll(tokens)) {
    if (token === '{' || token === '[') {
      depth++
      output += token + newline()
    } else if (token === '}' || token === ']') {
      depth--
      output += newline() + token
    } else if (token === ',') {
      output += ',' + newline()
    } else if (token === ':') {
      output += indent ? ': ' : ':'
    } else if (token.startsWith('{') || token.startsWith('[')) {
      output += token[0] + token.at(-1)
    } else {
      output += token
    }
    if (output.length > 16 * 1024 * 1024) throw new Error('输出过大，请减少缩进或缩小输入。')
  }
  return output
}

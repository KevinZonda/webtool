export interface RegexRequest {
  pattern: string
  flags: string
  text: string
  replacement?: string
}

export interface RegexMatch {
  start: number
  end: number
  groups: Record<string, string | undefined>
}

export type RegexResponse =
  | { error: string }
  | { matches: RegexMatch[], output?: string }

export function evaluateRegex({ pattern, flags, text, replacement }: RegexRequest): RegexResponse {
  if (text.length > 500_000 || pattern.length > 4096) {
    return { error: '表达式或文本过长，请缩短后重试。' }
  }
  let expression: RegExp
  try {
    expression = new RegExp(pattern, flags)
  } catch {
    return { error: '正则表达式无效，请检查括号、转义符和修饰符。' }
  }

  // matchAll advances past zero-width matches, including Unicode code points.
  const iterator = expression.global ? text.matchAll(expression) : [expression.exec(text)]
  const matches: RegexMatch[] = []
  let groupSize = 0
  let outputBound = text.length
  const refs = replacement?.match(/\$(?:[0-9]|<)/g)?.length ?? 0
  const contexts = replacement?.match(/\$['\x60]/g)?.length ?? 0
  const full = replacement?.match(/\$&/g)?.length ?? 0
  for (const match of iterator) {
    if (!match) break
    if (matches.length >= 2000 || match.length > 65) {
      return { error: '最多支持 2,000 个匹配项、每项 64 个捕获组，请缩小范围。' }
    }
    const start = match.index!
    const groups: RegexMatch['groups'] = { ...match.groups }
    let maxGroupLength = 0
    for (let i = 1; i < match.length; i++) {
      groups[i] = match[i]
      const length = match[i]?.length ?? 0
      groupSize += length
      maxGroupLength = Math.max(maxGroupLength, length)
    }
    if (groupSize > 1_000_000) return { error: '捕获内容过多，请缩短文本或减少分组。' }
    // Limit expansion from repeated references before invoking native replace.
    outputBound += (replacement?.length ?? 0) + refs * maxGroupLength + contexts * text.length + full * match[0].length
    if (outputBound > 4_000_000) return { error: '替换结果可能过长，请减少匹配或替换内容。' }
    matches.push({ start, end: start + match[0].length, groups })
  }
  expression.lastIndex = 0
  return { matches, output: replacement === undefined ? undefined : text.replace(expression, replacement) }
}

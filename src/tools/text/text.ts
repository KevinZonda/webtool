import { lines, segmenter } from '../../utils/text.ts'

const collator = new Intl.Collator('zh-CN', { numeric: true })

export function textStats(value: string) {
  let characters = 0
  // Count user-visible characters, including spaces and line breaks.
  for (const _ of segmenter?.segment(value) ?? value) characters++
  return { characters, lines: lines(value).length, bytes: new TextEncoder().encode(value).length }
}

function transformLines(input: string, transform: (rows: string[]) => string[]) {
  // Keep the terminating line break in place instead of sorting it to the top.
  const rows = lines(input)
  const terminated = rows.at(-1) === ''
  if (terminated) rows.pop()
  const result = transform(rows)
  return result.join('\n') + (terminated && result.length ? '\n' : '')
}

export const textOperations = [
  { label: '按行去重', run: (s: string) => transformLines(s, rows => Array.from(new Set(rows))) },
  { label: '按行升序', run: (s: string) => transformLines(s, rows => rows.sort(collator.compare)) },
  { label: '按行降序', run: (s: string) => transformLines(s, rows => rows.sort((a, b) => collator.compare(b, a))) },
  { label: '去除空行', run: (s: string) => transformLines(s, rows => rows.filter(line => line.trim())) },
  { label: '去除行首尾空白', run: (s: string) => transformLines(s, rows => rows.map(line => line.trim())) },
  { label: '转为大写', run: (s: string) => s.toUpperCase() },
  { label: '转为小写', run: (s: string) => s.toLowerCase() },
  { label: '仅统计', run: (s: string) => s },
]

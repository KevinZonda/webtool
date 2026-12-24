export const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('zh-CN', { granularity: 'grapheme' })
  : null

export function lines(value: string) {
  return value ? value.split(/\r\n?|\n/) : []
}

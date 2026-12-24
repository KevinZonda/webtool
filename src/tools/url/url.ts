import { validateText } from '../../utils/unicode.ts'

export type UrlFormat = 'component' | 'url' | 'form'

export function convertUrl(text: string, format: UrlFormat, decode: boolean) {
  try {
    if (format === 'url') return decode ? decodeURI(text) : encodeURI(text)
    if (format === 'component') return decode ? decodeURIComponent(text) : encodeURIComponent(text)
    if (decode) return decodeURIComponent(text.replace(/\+/g, ' '))
    return new URLSearchParams([['', validateText(text)]]).toString().slice(1)
  } catch {
    throw new Error(decode ? '无法解码，请检查百分号后的十六进制数字和 UTF-8 编码。' : '无法编码，请检查输入中的 Unicode 字符。')
  }
}

export function parseQuery(input: string) {
  const source = input.trim().split('#', 1)[0]
  const mark = source.indexOf('?')
  const isUrl = /^(?:[a-z][a-z\d+.-]*:\/\/|\/)/i.test(source)
  if (mark < 0 && isUrl) return {}

  // In a bare query such as next=/path?x=1, the question mark belongs to the value.
  const query = mark >= 0 && (isUrl || !/[=&]/.test(source.slice(0, mark)))
    ? source.slice(mark + 1) : source
  const pairs = new Map<string, string[]>()
  for (const part of query.split('&')) {
    if (!part) continue
    const separator = part.indexOf('=')
    const key = convertUrl(separator < 0 ? part : part.slice(0, separator), 'form', true)
    const value = separator < 0 ? '' : convertUrl(part.slice(separator + 1), 'form', true)
    const existing = pairs.get(key)
    if (existing) existing.push(value)
    else pairs.set(key, [value])
  }
  return Object.fromEntries(Array.from(pairs, ([key, values]) => [key, values.length === 1 ? values[0] : values]))
}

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

export type UnicodeFormat = 'text' | 'escape' | 'points' | 'hex'

function validateText(text: string) {
  // In Unicode mode the range only matches unpaired UTF-16 surrogates.
  if (/[\uD800-\uDFFF]/u.test(text)) throw new Error('存在未配对的 UTF-16 代理项，请检查转义序列。')
  return text
}

function fromPoint(hex: string) {
  const point = parseInt(hex, 16)
  if (point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) {
    throw new Error('请输入有效的 Unicode 码点，范围为 U+0000 至 U+10FFFF，且不包含代理项。')
  }
  return String.fromCodePoint(point)
}

function readUnicode(input: string, format: UnicodeFormat) {
  if (format === 'text' || !input) return input
  if (format === 'escape') {
    return input.replace(/\\u(?:\{([0-9a-fA-F]{1,6})\}|([0-9a-fA-F]{4}))?/g, (_, point, unit) => {
      if (point) return fromPoint(point)
      if (unit) return String.fromCharCode(parseInt(unit, 16))
      throw new Error('转义格式有误，请使用 \\u4E2D 或 \\u{1F600}。')
    })
  }

  const text = input.trim()
  if (!text) return ''
  if (format === 'points') {
    return text.split(/\s+/).map(token => {
      const match = /^(?:U\+)?([a-f\d]{1,6})$/i.exec(token)
      if (!match) throw new Error('请用空格分隔十六进制码点，例如 U+4E2D U+1F600。')
      return fromPoint(match[1])
    }).join('')
  }

  if (!/^(?:(?:0x|\\x)?[a-f\d]{2}\s*)+$/i.test(text)) {
    throw new Error('每个 UTF-8 字节需要两位十六进制数字，例如 E4 B8 AD。')
  }
  const bytes = Uint8Array.from(text.match(/[a-f\d]{2}/gi)!, pair => parseInt(pair, 16))
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new Error('这些字节无法解码为有效的 UTF-8 文本。')
  }
}

function hex(number: number, width: number) {
  return number.toString(16).toUpperCase().padStart(width, '0')
}

export function convertUnicode(input: string, from: UnicodeFormat, to: UnicodeFormat) {
  const text = validateText(readUnicode(input, from))
  switch (to) {
    case 'text': return text
    case 'escape': return text.replace(/[\s\S]/g, unit => '\\u' + hex(unit.charCodeAt(0), 4))
    case 'points': return Array.from(text, char => 'U+' + hex(char.codePointAt(0)!, 4)).join(' ')
    case 'hex': return Array.from(new TextEncoder().encode(text), byte => hex(byte, 2)).join(' ')
  }
}

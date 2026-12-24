export function encode(text: string) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

export function decode(text: string) {
  const input = text.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/')
  let binary: string
  try {
    binary = atob(input)
  } catch {
    throw new Error('Base64 格式有误，请检查字符和末尾的填充符。')
  }

  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0))
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new Error('解码后的内容不是有效的 UTF-8 文本。')
  }
}

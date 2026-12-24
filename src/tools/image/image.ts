import type { Dimensions } from '../../utils/canvas.ts'

export function parseImageBase64(value: string): Blob {
  const text = value.trim()
  const data = text.replace(/^data:image\/[a-z0-9.+-]+(?:;[^,;]*)*;base64,/i, '').replace(/\s/g, '')
  if (!data) throw new Error('请输入图片的 Base64 编码。')
  try {
    const binary = atob(data.replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i)
    return new Blob([bytes])
  } catch {
    throw new Error('Base64 格式有误，请检查编码或图片 Data URL。')
  }
}

// Use the actual bytes for pasted data and files, even when no MIME type is available.
export async function asImageBlob(input: Blob) {
  const header = String.fromCharCode(...new Uint8Array(await input.slice(0, 16).arrayBuffer()))
  let type = ''
  if (header.startsWith('\x89PNG\r\n\x1a\n')) type = 'image/png'
  else if (header.startsWith('\xff\xd8\xff')) type = 'image/jpeg'
  else if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') type = 'image/webp'
  else if (/^GIF8[79]a/.test(header)) type = 'image/gif'
  else if (/^ftypavi[fs]/.test(header.slice(4))) type = 'image/avif'
  else if (header.startsWith('BM')) type = 'image/bmp'
  else throw new Error('请选择 PNG、JPEG、WebP、GIF、AVIF 或 BMP 图片。')
  return input.slice(0, input.size, type)
}

export function scaledSize(original: Dimensions, axis: keyof Dimensions, pixels: number) {
  const ratio = pixels / original[axis]
  return {
    width: Math.max(1, Math.round(original.width * ratio)),
    height: Math.max(1, Math.round(original.height * ratio)),
  }
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 ** 2).toFixed(2) + ' MB'
}

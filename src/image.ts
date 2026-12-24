export const imageTypes = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
}
export type OutputType = keyof typeof imageTypes
export type Dimensions = { width: number, height: number }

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

export async function renderImage(source: ImageBitmap, size: Dimensions, type: OutputType, quality: number) {
  const { width, height } = size
  if (![width, height].every(n => Number.isInteger(n) && n > 0)) {
    throw new Error('宽度和高度需要填写正整数。')
  }
  // Avoid unbounded canvas allocations while editing dimensions.
  if (width > 16384 || height > 16384 || width * height > 40_000_000) {
    throw new Error('请将单边限制在 16,384 像素以内，总像素不超过 4,000 万。')
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('无法创建画布，请减小尺寸。')
  if (type === 'image/jpeg') {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, width, height)
  }
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, width, height)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality / 100))
  canvas.width = canvas.height = 0
  if (!blob) throw new Error('处理失败，请尝试较小的尺寸。')
  if (blob.type !== type) throw new Error('此浏览器不支持导出该格式，请尝试 PNG 或 JPEG。')
  return blob
}

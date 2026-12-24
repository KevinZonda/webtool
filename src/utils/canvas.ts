export const imageTypes = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
}
export type OutputType = keyof typeof imageTypes
export type Dimensions = { width: number, height: number }

export async function renderImage(source: CanvasImageSource, size: Dimensions, type: OutputType, quality = 100) {
  const { width, height } = size
  if (![width, height].every(n => Number.isInteger(n) && n > 0)) {
    throw new Error('宽度和高度需要填写正整数。')
  }
  // Avoid unbounded canvas allocations while editing dimensions.
  if (width > 16384 || height > 16384 || width * height > 40_000_000) {
    throw new RangeError('请将单边限制在 16,384 像素以内，总像素不超过 4,000 万。')
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  try {
    const context = canvas.getContext('2d')
    if (!context) throw new Error('无法创建画布，请减小尺寸。')
    if (type === 'image/jpeg') {
      context.fillStyle = '#fff'
      context.fillRect(0, 0, width, height)
    }
    context.imageSmoothingQuality = 'high'
    context.drawImage(source, 0, 0, width, height)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, quality / 100))
    if (!blob) throw new Error('处理失败，请尝试较小的尺寸。')
    if (blob.type !== type) throw new Error('此浏览器不支持导出该格式，请尝试 PNG 或 JPEG。')
    return blob
  } finally {
    canvas.width = canvas.height = 0
  }
}

import QRCode from 'qrcode'

export const correctionLevels = ['L', 'M', 'Q', 'H'] as const
export type CorrectionLevel = typeof correctionLevels[number]

export async function generateQr(text: string, level: CorrectionLevel) {
  // A version 40 QR code holds at most 7,089 digits. Avoid processing huge pastes.
  if (!text || text.length > 7089) throw new RangeError('内容为空或超出二维码容量。')
  const options = { errorCorrectionLevel: level, margin: 4, width: 1024 }
  const [svg, png] = await Promise.all([
    QRCode.toString(text, { ...options, type: 'svg' }),
    QRCode.toDataURL(text, { ...options, type: 'image/png' }),
  ])
  return { svg: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), png }
}

export async function readQr({ data, width, height }: ImageData) {
  const { default: jsQR } = await import('jsqr')
  const result = jsQR(data, width, height)
  if (!result) throw new Error('未识别到二维码，请尝试更清晰、完整的图片。')
  if (!result.data) throw new Error('二维码中没有可显示的文本。')
  return result.data
}

export async function scanImage(image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight))
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('当前浏览器无法处理图片。')
  context.fillStyle = 'white'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return readQr(context.getImageData(0, 0, canvas.width, canvas.height))
}

import test from 'node:test'
import assert from 'node:assert/strict'
import QRCode from 'qrcode'
import { correctionLevels, generateQr, readQr } from '../src/tools/qr/qr.ts'

test('QR exports a square PNG and SVG for each correction level', async () => {
  for (const level of correctionLevels) {
    const { png, svg } = await generateQr('WebTool · 中文 😀', level)
    assert.match(png, /^data:image\/png;base64,iVBOR/)
    const bytes = Buffer.from(png.split(',')[1], 'base64')
    assert.equal(bytes.readUInt32BE(16), 1024)
    assert.equal(bytes.readUInt32BE(20), 1024)
    assert.match(decodeURIComponent(svg.split(',')[1]), /^<svg .*width="1024" height="1024"/)
  }
})

test('QR scanner preserves UTF-8, punctuation and line breaks', async () => {
  const text = ' 你好，WebTool 😀\nhttps://example.org/?x=1&y=2'
  const { modules } = QRCode.create(text)
  const width = (modules.size + 8) * 5
  const data = new Uint8ClampedArray(width * width * 4).fill(255)
  for (let y = 20; y < width - 20; y++) {
    for (let x = 20; x < width - 20; x++) {
      if (!modules.get(Math.floor(y / 5) - 4, Math.floor(x / 5) - 4)) continue
      const start = (y * width + x) * 4
      data.fill(0, start, start + 3)
    }
  }
  assert.equal(await readQr({ data, width, height: width }), text)
  data.fill(255)
  await assert.rejects(readQr({ data, width, height: width }), /未识别到二维码/)
})

test('QR rejects empty or oversized input', async () => {
  await assert.rejects(generateQr('', 'M'))
  await assert.rejects(generateQr('1'.repeat(7090), 'L'))
  await assert.rejects(generateQr('中文'.repeat(1000), 'H'))
})

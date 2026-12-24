import test from 'node:test'
import { renderImage } from '../src/utils/canvas.ts'
import assert from 'node:assert/strict'
import { asImageBlob, formatBytes, parseImageBase64, scaledSize } from '../src/tools/image/image.ts'

test('image Base64 keeps binary bytes and detects the real format', async () => {
  const bytes = Buffer.from([0xff, 0xd8, 0xff, 0x11, 0x00, 0x00])
  const values = [bytes.toString('base64'), bytes.toString('base64url'), 'data:image/png;base64,\n' + bytes.toString('base64')]
  for (const value of values) {
    const image = await asImageBlob(parseImageBase64(value))
    assert.equal(image.type, 'image/jpeg')
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), bytes)
  }
})

test('rejects invalid Base64 and non-raster formats', async () => {
  for (const invalid of ['', '???', 'data:image/png;base64,']) {
    assert.throws(() => parseImageBase64(invalid), /Base64/)
  }
  await assert.rejects(asImageBlob(new Blob(['<svg/>'])), /请选择/)
})

test('resizing uses original dimensions and preserves at least one pixel', () => {
  assert.deepEqual(scaledSize({ width: 800, height: 600 }, 'width', 200), { width: 200, height: 150 })
  assert.deepEqual(scaledSize({ width: 800, height: 600 }, 'height', 50), { width: 67, height: 50 })
  assert.deepEqual(scaledSize({ width: 4, height: 1 }, 'width', 1), { width: 1, height: 1 })
  assert.equal(formatBytes(1024), '1.0 KB')
})

test('invalid output dimensions are rejected before allocating the canvas', async () => {
  for (const width of [0, -1, 1.2, 20000, NaN]) {
    await assert.rejects(renderImage(null, { width, height: 100 }, 'image/jpeg', 80), /正整数|像素/)
  }
  await assert.rejects(renderImage(null, { width: 8000, height: 8000 }, 'image/jpeg', 80), /像素/)
})

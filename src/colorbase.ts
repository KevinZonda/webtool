export const bases = [2, 8, 10, 16] as const
export type Base = typeof bases[number]

const prefixes = { 2: '0b', 8: '0o', 10: '', 16: '0x' }
const digits = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[a-f\d]+$/i }

export function parseInteger(input: string, base: Base) {
  const text = input.trim()
  const unsigned = text.replace(/^[+-]/, '')
  const prefix = prefixes[base]
  const raw = unsigned.toLowerCase().startsWith(prefix) ? unsigned.slice(prefix.length) : unsigned
  if (!digits[base].test(raw)) return null
  const value = BigInt(prefix + raw)
  return text.startsWith('-') ? -value : value
}

export const formats = ['HEX', 'RGB', 'HSL', 'HSV'] as const
export type Format = typeof formats[number]

function parseColor(input: string, format: Format): number[] | null {
  const text = input.trim().toLowerCase()
  if (format === 'HEX') {
    if (!/^#?(?:[a-f\d]{3}|[a-f\d]{6})$/.test(text)) return null
    const hex = text.replace(/^#/, '')
    const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex
    return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16))
  }

  // Accept either a function or a plain triple, separated by commas or spaces.
  const fn = /^(rgb|hsl|hsv)\((.*)\)$/.exec(text)
  if (fn && fn[1] !== format.toLowerCase()) return null
  const body = fn ? fn[2].trim() : text
  const parts = body.includes(',') ? body.split(/\s*,\s*/) : body.split(/\s+/)
  if (parts.length !== 3) return null
  const numeric = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(%|deg|°)?$/
  const channels = []
  for (const [i, part] of parts.entries()) {
    const match = numeric.exec(part)
    if (!match) return null
    const value = Number(match[1])
    const unit = match[2]
    if (!Number.isFinite(value)) return null
    if (format !== 'RGB' && i === 0) {
      if (unit === '%') return null
      channels.push(((value % 360) + 360) % 360)
    } else {
      if (unit && unit !== '%') return null
      const max = format === 'RGB' && !unit ? 255 : 100
      if (value < 0 || value > max) return null
      channels.push(value / max)
    }
  }
  if (format === 'RGB') return channels.map(n => n * 255)

  const [hue, saturation, level] = channels
  const chroma = saturation * (format === 'HSL' ? 1 - Math.abs(2 * level - 1) : level)
  const offset = level - (format === 'HSL' ? chroma / 2 : chroma)
  const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1))
  const sectors = [
    [chroma, x, 0], [x, chroma, 0], [0, chroma, x],
    [0, x, chroma], [x, 0, chroma], [chroma, 0, x],
  ]
  return sectors[Math.floor(hue / 60)].map(n => (n + offset) * 255)
}

const round = (n: number) => Math.round(n * 100) / 100

export function convertColor(input: string, format: Format): Record<Format, string> | null {
  const channels = parseColor(input, format)
  if (!channels) return null
  const bytes = channels.map(n => Math.round(n + 1e-10))
  const [r, g, b] = bytes
  const max = Math.max(...bytes)
  const min = Math.min(...bytes)
  const delta = max - min
  let hue = 0
  if (delta) {
    const sector = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
    hue = round((sector * 60 + 360) % 360)
  }
  const light = (max + min) / 510
  const hslSat = delta ? delta / (255 - Math.abs(max + min - 255)) : 0
  const hsvSat = max ? delta / max : 0
  return {
    HEX: '#' + bytes.map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase(),
    RGB: `rgb(${bytes.join(', ')})`,
    HSL: `hsl(${hue}, ${round(hslSat * 100)}%, ${round(light * 100)}%)`,
    HSV: `hsv(${hue}, ${round(hsvSat * 100)}%, ${round(max * 100 / 255)}%)`,
  }
}

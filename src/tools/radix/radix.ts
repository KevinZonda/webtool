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

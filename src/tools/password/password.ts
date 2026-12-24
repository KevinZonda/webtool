export const minLength = 4
export const maxLength = 64
export const similar = '0O1Il|'

export const groups = [
  { value: 'upper', name: '大写字母', example: 'A–Z', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { value: 'lower', name: '小写字母', example: 'a–z', chars: 'abcdefghijklmnopqrstuvwxyz' },
  { value: 'digit', name: '数字', example: '0–9', chars: '0123456789' },
  { value: 'symbol', name: '特殊符号', example: '!@#', chars: '!@#$%^&*()-_=+[]{}:;,.?/~|<>' },
]

export interface Settings {
  length: number
  types: string[]
  excludeSimilar: boolean
}

export const defaults: Settings = {
  length: 20,
  types: groups.map(group => group.value),
  excludeSimilar: false,
}

export function generate(settings: Settings) {
  const { length, types, excludeSimilar } = settings
  const pools = groups.filter(group => types.includes(group.value)).map(({ chars }) =>
    excludeSimilar ? [...chars].filter(c => !similar.includes(c)).join('') : chars,
  )
  if (!pools.length || !Number.isInteger(length) || length < minLength || length > maxLength) {
    throw new RangeError('密码设置无效')
  }

  const alphabet = pools.join('')
  // Reject the incomplete last interval so every character is equally likely.
  const limit = 256 - 256 % alphabet.length
  const bytes = new Uint8Array(length * 2)
  let value = ''
  do {
    value = ''
    while (value.length < length) {
      for (const byte of crypto.getRandomValues(bytes)) {
        if (byte < limit) value += alphabet[byte % alphabet.length]
        if (value.length === length) break
      }
    }
  } while (pools.some(pool => ![...value].some(c => pool.includes(c))))

  // Approximate strength for these randomly generated passwords only.
  const bits = length * Math.log2(alphabet.length)
  const level = bits >= 100 ? 4 : bits >= 75 ? 3 : bits >= 50 ? 2 : 1
  return { value, level }
}

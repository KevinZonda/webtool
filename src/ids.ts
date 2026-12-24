import { nanoid } from 'nanoid'
import { v4, v7 } from 'uuid'

export const modes = {
  v4: { label: 'UUID v4', hint: '随机生成' },
  v7: { label: 'UUID v7', hint: '按时间排序' },
  random: { label: '随机 ID', hint: '适用于 URL' },
}

export interface IdSettings {
  mode: keyof typeof modes
  count: number
  length: number
}

export const defaults: IdSettings = { mode: 'v4', count: 1, length: 21 }
export const maxCount = 100
export const minLength = 4
export const maxLength = 64

export function generateIds({ mode, count, length }: IdSettings) {
  if (!Number.isInteger(count) || count < 1 || count > maxCount) {
    throw new RangeError('生成数量超出范围')
  }
  if (!Number.isInteger(length) || length < minLength || length > maxLength) {
    throw new RangeError('随机 ID 长度超出范围')
  }

  return Array.from({ length: count }, () => {
    if (mode === 'random') return nanoid(length)
    return mode === 'v7' ? v7() : v4()
  })
}

export function formatUuid(id: string, options: string[]) {
  const formatted = options.includes('compact') ? id.replaceAll('-', '') : id
  return options.includes('upper') ? formatted.toUpperCase() : formatted
}

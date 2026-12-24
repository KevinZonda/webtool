import { DateTime } from 'luxon'
import { CronExpressionParser } from 'cron-parser'
import cronstrue from 'cronstrue'
import 'cronstrue/locales/zh_CN'

export const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
export const zones = Array.from(new Set([
  localZone, 'UTC', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Tokyo', 'Asia/Singapore',
  'Europe/London', 'America/New_York', 'America/Los_Angeles',
  ...(Intl.supportedValuesOf?.('timeZone') ?? []),
]))

export type TimeUnit = 'auto' | 'seconds' | 'milliseconds' | 'iso'

export function convertTime(input: string, unit: TimeUnit, zone: string) {
  const text = input.trim()
  if (!text) throw new Error('请输入时间戳或日期时间。')
  const number = /^[-+]?(\d+)(?:\.\d{1,3})?$/.exec(text)
  if (unit === 'auto') {
    unit = !number ? 'iso' : number[1].length > 10 && !text.includes('.') ? 'milliseconds' : 'seconds'
  }

  let date: DateTime
  if (unit === 'iso') {
    const iso = text.replace(/^(\d{4}-\d{2}-\d{2}) +/, '$1T').replace(/ +([+-]\d{2}:\d{2})$/, '$1')
    if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/i.test(iso)) throw new Error('请输入日期时间，例如 2026-01-01 08:00:00。')
    date = DateTime.fromISO(iso, { zone })
    if (!date.isValid) throw new Error('请检查日期和时间是否有效。')
    // Luxon normalizes missing wall-clock times across DST boundaries.
    if (!/(?:Z|T.*[+-]\d{2}(?::?\d{2})?)$/i.test(iso)) {
      const wallClock = DateTime.fromISO(iso, { zone: 'UTC' })
      if (!date.setZone('UTC', { keepLocalTime: true }).equals(wallClock)) {
        throw new Error('此时区中不存在该时间，请检查夏令时切换。')
      }
      if (date.getPossibleOffsets().length > 1) throw new Error('此时间在夏令时切换时重复，请补充 UTC 偏移量。')
    }
  } else {
    if (!number || (unit === 'milliseconds' && text.includes('.'))) throw new Error('请检查时间戳及所选单位。')
    const ms = unit === 'seconds' ? Math.round(Number(text) * 1000) : Number(text)
    date = DateTime.fromMillis(ms, { zone })
    if (!date.isValid) throw new Error('时间戳超出有效范围。')
  }

  return {
    local: date.toFormat('yyyy-MM-dd HH:mm:ss.SSS ZZ'),
    iso: date.toJSDate().toISOString(),
    seconds: String(date.toUnixInteger()),
    milliseconds: String(date.toMillis()),
  }
}

export function parseCron(input: string, zone: string, now = new Date()) {
  const expression = input.trim().replace(/\s+/g, ' ')
  const fields = expression.split(' ')
  if (fields.length !== 5 && fields.length !== 6) {
    throw new Error('请输入五段 Cron 表达式，也可以在开头添加秒。')
  }
  // Skip hashed schedules since they would change on each refresh. THU is a weekday.
  if (expression.length > 300 || /H/i.test(expression.replace(/THU/gi, ''))) throw new Error('请使用标准 Cron 字段。')

  let dates: string[]
  try {
    const schedule = CronExpressionParser.parse(expression, { tz: zone, currentDate: now })
    dates = Array.from({ length: 5 }, () => DateTime.fromJSDate(schedule.next().toDate(), { zone })
      .setLocale('zh-CN').toFormat('yyyy-MM-dd HH:mm:ss  ccc  ZZ'))
  } catch {
    throw new Error('无法计算下一次执行时间，请检查各字段取值和日期。')
  }

  let description: string
  try {
    description = cronstrue.toString(expression, {
      locale: 'zh_CN', use24HourTimeFormat: true, logicalAndDayFields: false,
    })
  } catch {
    description = '请参考下方的执行时间。'
  }
  return { description, dates }
}

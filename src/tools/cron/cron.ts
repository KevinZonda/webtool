import { DateTime } from 'luxon'
import { CronExpressionParser } from 'cron-parser'
import cronstrue from 'cronstrue'
import 'cronstrue/locales/zh_CN'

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

import test from 'node:test'
import assert from 'node:assert/strict'
import { convertTime } from '../src/tools/time/time.ts'
import { parseCron } from '../src/tools/cron/cron.ts'

test('Unix seconds, milliseconds and ISO with offsets identify the same instant', () => {
  const zone = 'Asia/Shanghai'
  const result = convertTime('1704067200.123', 'auto', zone)
  assert.equal(result.local, '2024-01-01 08:00:00.123 +08:00')
  assert.equal(result.seconds, '1704067200')
  assert.equal(result.iso, '2024-01-01T00:00:00.123Z')
  assert.equal(result.milliseconds, '1704067200123')
  assert.deepEqual(convertTime(result.milliseconds, 'auto', zone), result)
  assert.deepEqual(convertTime(result.local, 'auto', zone), result)
  assert.deepEqual(convertTime('2024-01-01T09:00:00.123+09:00', 'auto', zone), result)
  assert.deepEqual(convertTime('2024-01-01 08:00:00.123', 'iso', zone), result)
  assert.equal(convertTime('-1', 'milliseconds', 'UTC').iso, '1969-12-31T23:59:59.999Z')
  assert.equal(convertTime('0', 'seconds', 'UTC').milliseconds, '0')
})

test('invalid dates and DST gaps or overlaps require correction', () => {
  const zone = 'America/New_York'
  for (const input of ['', 'invalid', '2025-02-29', '999999999999999999']) {
    assert.throws(() => convertTime(input, 'auto', zone))
  }
  assert.throws(() => convertTime('2024-03-10 02:30:00', 'auto', zone), /不存在/)
  assert.throws(() => convertTime('2024-11-03 01:30:00', 'auto', zone), /重复/)
  assert.equal(convertTime('2024-11-03T01:30:00-04:00', 'auto', zone).iso, '2024-11-03T05:30:00.000Z')
})

test('Cron schedules in selected zone, skips weekends and uses next five dates', () => {
  const result = parseCron('0 9 * * 1-5', 'Asia/Shanghai', new Date('2024-01-05T01:00:00Z'))
  assert.equal(result.dates.length, 5)
  assert.match(result.dates[0], /^2024-01-08 09:00:00.*\+08:00$/)
  assert.match(result.dates[4], /^2024-01-12 09:00:00/)
  assert.match(result.description, /星期一/)
})

test('Cron supports optional seconds and rejects invalid schedules', () => {
  const result = parseCron('*/5 * * * * *', 'UTC', new Date('2024-01-01T00:00:00Z'))
  assert.match(result.dates[0], /^2024-01-01 00:00:05/)
  for (const input of ['* * *', '61 * * * *', '0 0 31 2 *', 'bad expression']) {
    assert.throws(() => parseCron(input, 'UTC'))
  }
})

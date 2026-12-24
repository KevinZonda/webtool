import { useMemo, useState } from 'react'
import { H2, Link } from '@kevinzonda/design'
import { RefreshCw } from 'lucide-react'
import { CopyButton } from '../../components/CopyButton'
import { ZoneField } from '../../components/ZoneField'
import { localZone } from '../../utils/zones'
import { parseCron } from './cron'
import '../../styles/timecron.css'

const presets = [
  ['每 5 分钟', '*/5 * * * *'], ['每小时', '0 * * * *'], ['每天', '0 9 * * *'],
  ['周一至周五', '0 9 * * 1-5'], ['每月 1 日', '0 9 1 * *'],
]

function values(first: number, last: number) {
  return Array.from({ length: last - first + 1 }, (_, i) => String(i + first))
}

const intervals = ['*/5', '*/10', '*/15', '*/30', ...values(0, 59)]
const fields = [
  { name: '秒', choices: intervals },
  { name: '分钟', choices: intervals },
  { name: '小时', choices: ['*/2', '*/3', '*/6', '*/12', ...values(0, 23)] },
  { name: '日期', choices: values(1, 31) },
  { name: '月份', choices: values(1, 12) },
  { name: '星期', choices: ['1-5', '0,6', ...values(0, 6)] },
]
const weekdays: Record<string, string> = {
  '1-5': '周一至周五', '0,6': '周末', 0: '周日', 1: '周一', 2: '周二', 3: '周三', 4: '周四', 5: '周五', 6: '周六',
}

export default function CronTool() {
  const [input, setInput] = useState('0 9 * * 1-5')
  const [zone, setZone] = useState(localZone)
  const [refresh, setRefresh] = useState(0)
  const { result, error } = useMemo(() => {
    try {
      return { result: parseCron(input, zone) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [input, zone, refresh])

  const parts = input.trim().split(/\s+/)
  const hasSeconds = parts.length === 6
  const complete = hasSeconds || parts.length === 5

  return (
    <section className="utility tc-tool" aria-label="Cron 表达式">
      <div className="tc-cron-fields">
        <label className="tool-field">Cron 表达式
          <input value={input} onChange={e => setInput(e.target.value)} spellCheck={false}
            aria-invalid={!!error} placeholder="分 时 日 月 星期" />
        </label>
        <ZoneField value={zone} onChange={setZone} />
        <CopyButton label="复制表达式" value={result ? input.trim() : ''} />
      </div>
      <div className="tool-bar tc-presets">
        {presets.map(([name, value]) => <Link key={value} onClick={() => setInput(value)}>{name}</Link>)}
      </div>
      <div className="tc-builder">
        {fields.map(({ name, choices }, index) => {
          const position = hasSeconds ? index : index - 1
          const current = complete ? (parts[position] ?? '') : '*'
          const custom = current && current !== '*' && !choices.includes(current)
          return (
            <label key={name} className="tool-field">{name}
              <select disabled={!complete} value={current} onChange={e => {
                const value = e.target.value
                if (position < 0) parts.unshift(value)
                else if (!value) parts.shift()
                else parts[position] = value
                setInput(parts.join(' '))
              }}>
                {index === 0 && <option value="">省略</option>}
                <option value="*">任意</option>
                {custom && <option value={current}>{current}</option>}
                {choices.map(choice => (
                  <option key={choice} value={choice}>{index === 5 ? weekdays[choice] : choice}</option>
                ))}
              </select>
            </label>
          )
        })}
      </div>
      {error && <p role="alert" className="warning">{error}</p>}
      {result && (
        <>
          <div className="tool-output tc-description">{result.description}</div>
          <div className="section-heading">
            <H2 variant="m">未来 5 次执行时间</H2>
            <Link onClick={() => setRefresh(refresh + 1)}><RefreshCw size={16} />刷新</Link>
          </div>
          <ol className="tc-schedule">
            {result.dates.map(date => <li key={date}>{date}</li>)}
          </ol>
        </>
      )}
    </section>
  )
}

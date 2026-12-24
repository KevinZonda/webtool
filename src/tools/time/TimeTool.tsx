import { useState } from 'react'
import { H2, Hint, Input, Link, Select, SummaryList } from '@kevinzonda/design'
import { Clock3 } from 'lucide-react'
import { CopyButton } from '../../components/CopyButton'
import { localZone } from '../../utils/zones'
import { ZoneField } from '../../components/ZoneField'
import { convertTime, type TimeUnit } from './time'
import '../../styles/timecron.css'

const outputNames = { local: '所选时区', iso: 'ISO 8601 (UTC)', seconds: 'Unix 秒', milliseconds: 'Unix 毫秒' }
const formats = [
  { value: 'auto', label: '自动识别' },
  { value: 'seconds', label: 'Unix 秒' },
  { value: 'milliseconds', label: 'Unix 毫秒' },
  { value: 'iso', label: '日期时间 / ISO 8601' },
]

export default function TimeTool() {
  const [input, setInput] = useState(() => String(Date.now()))
  const [unit, setUnit] = useState<TimeUnit>('auto')
  const [zone, setZone] = useState(localZone)
  let output
  let error
  try {
    output = convertTime(input, unit, zone)
  } catch (e) {
    error = (e as Error).message
  }

  return (
    <section className="utility tc-tool" aria-label="时间戳转换">
      <div className="tc-time-fields">
        <Input label="时间戳或日期时间" labelSize="s" value={input} onChange={e => setInput(e.target.value)}
          placeholder="例如 2026-01-01 08:00:00" spellCheck={false} error={error && <span role="alert">{error}</span>} />
        <Select label="输入格式" labelSize="s" value={unit} options={formats} onChange={value => setUnit(value as TimeUnit)} />
        <ZoneField value={zone} onChange={setZone} />
      </div>
      <Hint className="tc-note">未标明时区的日期按所选时区解析。自动识别时，超过 10 位的整数按毫秒计算。</Hint>
      <div className="section-heading">
        <H2 variant="m">转换结果</H2>
        <Link onClick={() => { setUnit('auto'); setInput(String(Date.now())) }}><Clock3 size={16} />使用当前时间</Link>
      </div>
      {output && (
        <SummaryList className="tc-values" items={Object.entries(output).map(([key, value]) => ({
          key: outputNames[key as keyof typeof outputNames],
          value: <><code>{value}</code><CopyButton label="复制" value={value} /></>,
        }))} />
      )}
    </section>
  )
}

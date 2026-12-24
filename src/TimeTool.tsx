import { useState } from 'react'
import { H2, Link } from '@kevinzonda/design'
import { Clock3 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { convertTime, localZone, zones, type TimeUnit } from './timecron'
import './timecron.css'

export function ZoneField({ value, onChange }: { value: string, onChange: (zone: string) => void }) {
  return (
    <label className="tool-field">时区
      <select value={value} onChange={e => onChange(e.target.value)}>
        {zones.map(zone => <option key={zone} value={zone}>{zone === localZone ? '本地 · ' : ''}{zone}</option>)}
      </select>
    </label>
  )
}

const outputNames = { local: '所选时区', iso: 'ISO 8601 (UTC)', seconds: 'Unix 秒', milliseconds: 'Unix 毫秒' }

export function TimeTool() {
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
        <label className="tool-field">时间戳或日期时间
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            placeholder="例如 2026-01-01 08:00:00" spellCheck={false} aria-invalid={!!error} />
        </label>
        <label className="tool-field">输入格式
          <select value={unit} onChange={e => setUnit(e.target.value as TimeUnit)}>
            <option value="auto">自动识别</option>
            <option value="seconds">Unix 秒</option>
            <option value="milliseconds">Unix 毫秒</option>
            <option value="iso">日期时间 / ISO 8601</option>
          </select>
        </label>
        <ZoneField value={zone} onChange={setZone} />
      </div>
      <p className="tc-note">未标明时区的日期按所选时区解析。自动识别时，超过 10 位的整数按毫秒计算。</p>
      <div className="section-heading">
        <H2 variant="m">转换结果</H2>
        <Link onClick={() => { setUnit('auto'); setInput(String(Date.now())) }}><Clock3 size={16} />使用当前时间</Link>
      </div>
      {error && <p role="alert" className="warning">{error}</p>}
      {output && (
        <dl className="tc-values">
          {Object.entries(output).map(([key, value]) => (
            <div key={key}>
              <dt>{outputNames[key as keyof typeof outputNames]}</dt>
              <dd><code>{value}</code></dd>
              <dd><CopyButton label="复制" value={value} /></dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

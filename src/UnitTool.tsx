import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { convertUnit, parseQuantity, units } from './ipunits'
import './ipunits.css'

const initialPairs: Record<string, [string, string]> = {
  数据容量: ['GiB', 'MiB'], 时间: ['h', 'min'], 长度: ['m', 'cm'], 温度: ['°C', '°F'],
  质量: ['kg', 'g'], 速度: ['km/h', 'm/s'], 面积: ['m²', 'ft²'], 体积: ['L', 'mL'],
}

export function UnitTool() {
  const [category, setCategory] = useState('数据容量')
  const [[from, to], setPair] = useState(initialPairs[category])
  const [input, setInput] = useState('1')
  const choices = units[category]
  const source = choices.find(([symbol]) => symbol === from)!
  let error
  let value: number | undefined
  try {
    if (input.trim()) value = parseQuantity(input)
  } catch (e) {
    error = (e as Error).message
  }
  const results = new Map(choices.map(unit => [unit[0], value === undefined ? '' : convertUnit(value, source, unit)]))
  const output = results.get(to)!
  const options = choices.map(([symbol, name]) => (
    <option key={symbol} value={symbol}>{name}（{symbol}）</option>
  ))

  return (
    <section className="utility unit-tool" aria-label="单位换算">
      <div className="unit-categories" role="group" aria-label="换算类别">
        {Object.keys(units).map(name => (
          <button key={name} aria-pressed={name === category} onClick={() => {
            if (category !== name) {
              setCategory(name)
              setPair(initialPairs[name])
            }
          }}>{name}</button>
        ))}
      </div>
      <div className="unit-pair">
        <label className="tool-field">原单位
          <select value={from} onChange={e => setPair([e.target.value, to])}>{options}</select>
        </label>
        <button className="swap" aria-label="交换单位" title="交换单位" onClick={() => setPair([to, from])}>
          <ArrowLeftRight size={22} />
        </button>
        <label className="tool-field">目标单位
          <select value={to} onChange={e => setPair([from, e.target.value])}>{options}</select>
        </label>
      </div>
      <label className="tool-field">输入数值（{from}）
        <input inputMode="decimal" autoComplete="off" spellCheck={false} placeholder="请输入数值"
          value={input} onChange={e => setInput(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? 'unit-error' : undefined} />
      </label>
      {error && <p role="alert" className="warning" id="unit-error">{error}</p>}
      <div className="tool-output unit-result">
        <div>
          <span>换算结果</span>
          <strong aria-live="polite">{output || '—'} {to}</strong>
        </div>
        <CopyButton value={output === '超出范围' ? '' : output} label="复制数值" />
      </div>
      {category === '数据容量' && <p className="unit-hint">十进制单位每级相差 1,000 倍，二进制单位每级相差 1,024 倍。1 B = 8 bit。</p>}
      {value !== undefined && (
        <dl className="unit-details" aria-label="其他单位换算结果">
          {choices.filter(([symbol]) => symbol !== from && symbol !== to).map(([symbol, name]) => (
            <div key={symbol}>
              <dt>{name}</dt>
              <dd>{results.get(symbol)} {symbol}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

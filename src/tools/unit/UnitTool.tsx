import { useState } from 'react'
import { Hint, Input, Select, SummaryList } from '@kevinzonda/design'
import { SwapButton } from '../../components/ToolControls'
import { CopyButton } from '../../components/CopyButton'
import { convertUnit, parseQuantity, units } from './unit'
import '../../styles/ipunits.css'

const initialPairs: Record<string, [string, string]> = {
  数据容量: ['GiB', 'MiB'], 时间: ['h', 'min'], 长度: ['m', 'cm'], 温度: ['°C', '°F'],
  质量: ['kg', 'g'], 速度: ['km/h', 'm/s'], 面积: ['m²', 'ft²'], 体积: ['L', 'mL'],
}

export default function UnitTool() {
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
  const options = choices.map(([symbol, name]) => ({ value: symbol, label: `${name}（${symbol}）` }))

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
        <Select label="原单位" labelSize="s" value={from} options={options} onChange={next => setPair([next, to])} />
        <SwapButton label="交换单位" onClick={() => setPair([to, from])} />
        <Select label="目标单位" labelSize="s" value={to} options={options} onChange={next => setPair([from, next])} />
      </div>
      <Input label={`输入数值（${from}）`} labelSize="s" inputMode="decimal" autoComplete="off" spellCheck={false}
        placeholder="请输入数值" value={input} onChange={e => setInput(e.target.value)}
        error={error && <span role="alert">{error}</span>} />
      <div className="tool-output unit-result">
        <div>
          <span>换算结果</span>
          <strong aria-live="polite">{output || '—'} {to}</strong>
        </div>
        <CopyButton value={output === '超出范围' ? '' : output} label="复制数值" />
      </div>
      {category === '数据容量' && <Hint>十进制单位每级相差 1,000 倍，二进制单位每级相差 1,024 倍。1 B = 8 bit。</Hint>}
      {value !== undefined && (
        <section aria-label="其他单位换算结果">
          <SummaryList className="unit-details" items={choices.filter(([symbol]) => symbol !== from && symbol !== to)
            .map(([symbol, name]) => ({ key: name, value: `${results.get(symbol)} ${symbol}` }))} />
        </section>
      )}
    </section>
  )
}

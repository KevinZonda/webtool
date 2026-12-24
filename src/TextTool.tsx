import { useMemo, useState } from 'react'
import { Link, Select, Textarea } from '@kevinzonda/design'
import { CornerDownLeft, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { textOperations, textStats } from './text'
import './text.css'

const options = textOperations.map(({ label }) => ({ label, value: label }))

function Stats({ value }: { value: string }) {
  const stats = useMemo(() => textStats(value), [value])
  return (
    <p className="wt-text-stats">
      <span>{stats.characters} 字符</span>
      <span>{stats.lines} 行</span>
      <span>{stats.bytes} 字节（UTF-8）</span>
    </p>
  )
}

export function TextTool() {
  const [input, setInput] = useState('')
  const [selected, setSelected] = useState(options[0].value)
  const operation = textOperations.find(item => item.label === selected) ?? textOperations[0]
  const output = useMemo(() => operation.run(input), [operation, input])

  function apply() {
    setInput(output)
    setSelected('仅统计')
  }

  return (
    <section className="utility wt-text" aria-label="文本处理">
      <div className="section-heading codec-heading">
        <Select label="处理方式" labelSize="s" value={selected} options={options} onChange={setSelected} />
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors pair">
        <div>
          <Textarea label="原始文本" labelSize="s" rows={10} spellCheck={false}
            autoCapitalize="off" autoComplete="off" value={input} onChange={e => setInput(e.target.value)}
            placeholder="输入或粘贴要处理的文本" />
          <Stats value={input} />
        </div>
        <div>
          <Textarea label="处理结果" labelSize="s" rows={10} spellCheck={false}
            value={output} placeholder="结果将自动显示在这里" readOnly />
          <Stats value={output} />
        </div>
      </div>
      <div className="codec-bottom">
        <button type="button" className="wt-text-apply" disabled={input === output} onClick={apply}>
          <CornerDownLeft size={16} />用结果替换原文
        </button>
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

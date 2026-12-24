import { useState } from 'react'
import { H2, Hint, Input } from '@kevinzonda/design'
import { ToolError } from '../../components/ToolError'
import { ToolHeader } from '../../components/ToolControls'
import { CopyButton } from '../../components/CopyButton'
import { bases, parseInteger, type Base } from './radix'
import '../../styles/colorbase.css'

const labels = { 2: '二进制', 8: '八进制', 10: '十进制', 16: '十六进制' }
const examples = { 2: '11111111', 8: '377', 10: '255', 16: 'FF' }

export default function RadixTool() {
  const [source, setSource] = useState<{ base: Base, text: string }>({ base: 10, text: '255' })
  const parsed = parseInteger(source.text, source.base)
  const error = parsed == null && source.text.trim() !== ''

  return (
    <section className="utility cb-radix" aria-label="进制转换">
      <ToolHeader onClear={() => setSource({ base: 10, text: '' })}>
        <H2 variant="m">整数转换</H2>
      </ToolHeader>
      {bases.map(base => {
        const value = parsed?.toString(base).toUpperCase() ?? ''
        const editing = base === source.base
        return (
          <div key={base} className="cb-row">
            <Input label={labels[base]} labelSize="s" autoComplete="off" spellCheck={false}
              value={editing ? source.text : value} placeholder={examples[base]}
              onChange={e => setSource({ base, text: e.target.value })}
              aria-invalid={editing && error} aria-describedby={editing && error ? 'radix-error' : undefined} />
            <CopyButton value={value} label={'复制' + labels[base]} />
          </div>
        )
      })}
      {error && <ToolError id="radix-error">请输入有效的{labels[source.base]}整数。</ToolError>}
      <Hint className="cb-hint">在任意一栏输入整数即可转换，支持负数和 0b、0o、0x 前缀。</Hint>
    </section>
  )
}

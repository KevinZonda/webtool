import { useMemo, useState } from 'react'
import { Link, Textarea } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { convertUnicode, type UnicodeFormat } from './encoding'
import './encoding.css'

const formats = {
  text: { name: '文本', example: '中文😀' },
  escape: { name: 'Unicode 转义', example: '\\u4E2D\\u6587\\uD83D\\uDE00' },
  points: { name: 'Unicode 码点', example: 'U+4E2D U+6587 U+1F600' },
  hex: { name: 'UTF-8 Hex', example: 'E4 B8 AD E6 96 87 F0 9F 98 80' },
}

function FormatSelect({ label, value, onChange }: {
  label: string
  value: UnicodeFormat
  onChange: (format: UnicodeFormat) => void
}) {
  return (
    <select className="govuk-select" aria-label={label} value={value}
      onChange={e => onChange(e.target.value as UnicodeFormat)}>
      {Object.entries(formats).map(([key, { name }]) => <option key={key} value={key}>{name}</option>)}
    </select>
  )
}

export function UnicodeTool() {
  const [input, setInput] = useState('')
  const [from, setFrom] = useState<UnicodeFormat>('text')
  const [to, setTo] = useState<UnicodeFormat>('escape')
  const { output, error } = useMemo(() => {
    try {
      return { output: convertUnicode(input, from, to) }
    } catch (e) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, from, to])

  function swap() {
    if (output) setInput(output)
    setFrom(to)
    setTo(from)
  }

  return (
    <section className="utility encoding-tool" aria-label="Unicode 转换">
      <div className="section-heading codec-heading">
        <div className="encoding-selects">
          <FormatSelect label="输入格式" value={from} onChange={setFrom} />
          <span>转为</span>
          <FormatSelect label="输出格式" value={to} onChange={setTo} />
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors">
        <Textarea label={'输入 · ' + formats[from].name} labelSize="s" rows={10} spellCheck={false}
          autoCapitalize="off" autoComplete="off" autoCorrect="off" value={input} onChange={e => setInput(e.target.value)}
          placeholder={'例如 ' + formats[from].example} aria-invalid={!!error}
          aria-describedby={error ? 'unicode-error' : undefined} />
        <button className="swap" aria-label="交换输入和输出" title="交换输入和输出" onClick={swap}>
          <ArrowLeftRight size={22} />
        </button>
        <Textarea label={'输出 · ' + formats[to].name} labelSize="s" rows={10} spellCheck={false}
          value={output} placeholder="结果将自动显示在这里" readOnly />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" id="unicode-error" role="alert">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

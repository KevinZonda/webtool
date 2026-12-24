import { useMemo, useState } from 'react'
import { Select } from '@kevinzonda/design'
import { ToolHeader } from '../../components/ToolControls'
import { ConverterEditors } from '../../components/ConverterEditors'
import { convertUnicode, type UnicodeFormat } from './unicode'
import '../../styles/encoding.css'

const formats = {
  text: { name: '文本', example: '中文😀' },
  escape: { name: 'Unicode 转义', example: '\\u4E2D\\u6587\\uD83D\\uDE00' },
  points: { name: 'Unicode 码点', example: 'U+4E2D U+6587 U+1F600' },
  hex: { name: 'UTF-8 Hex', example: 'E4 B8 AD E6 96 87 F0 9F 98 80' },
}
const formatOptions = Object.entries(formats).map(([value, { name }]) => ({ value, label: name }))

function FormatSelect({ label, value, onChange }: {
  label: string
  value: UnicodeFormat
  onChange: (format: UnicodeFormat) => void
}) {
  return (
    <Select label={label} classNames={{ label: 'govuk-visually-hidden' }}
      options={formatOptions} value={value} onChange={next => onChange(next as UnicodeFormat)} />
  )
}

export default function UnicodeTool() {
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
      <ToolHeader onClear={() => setInput('')}>
        <div className="encoding-selects">
          <FormatSelect label="输入格式" value={from} onChange={setFrom} />
          <span>转为</span>
          <FormatSelect label="输出格式" value={to} onChange={setTo} />
        </div>
      </ToolHeader>
      <ConverterEditors input={input} onInput={setInput} output={output} error={error} rows={10} onSwap={swap} allowEmptySwap
        inputLabel={'输入 · ' + formats[from].name} outputLabel={'输出 · ' + formats[to].name}
        placeholder={'例如 ' + formats[from].example} />
    </section>
  )
}

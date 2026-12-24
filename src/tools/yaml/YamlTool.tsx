import { useMemo, useState } from 'react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { ConverterEditors } from '../../components/ConverterEditors'
import { convertMarkup } from './yaml'
import '../../styles/markup.css'

export default function YamlTool() {
  const [from, setFrom] = useState<'JSON' | 'YAML'>('JSON')
  const [input, setInput] = useState('')
  const to = from === 'JSON' ? 'YAML' : 'JSON'
  const { output, error } = useMemo(() => {
    try {
      return { output: convertMarkup(input, from) }
    } catch (e) {
      return { output: '', error: e instanceof RangeError ? '输入过大或嵌套层级过深。' : (e as Error).message }
    }
  }, [input, from])

  return (
    <section className="utility wt-markup" aria-label="JSON 和 YAML 转换">
      <ToolHeader onClear={() => setInput('')}>
        <ModeSwitch label="转换方向" value={from} onChange={setFrom}
          options={[['JSON', 'JSON → YAML'], ['YAML', 'YAML → JSON']]} />
      </ToolHeader>
      <ConverterEditors input={input} onInput={setInput} output={output} error={error} rows={12}
        inputLabel={from + ' 输入'} outputLabel={to + ' 结果'} placeholder={'输入或粘贴 ' + from}
        onSwap={() => { setFrom(to); setInput(output) }} />
    </section>
  )
}

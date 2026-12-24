import { useMemo, useState } from 'react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { ConverterEditors } from '../../components/ConverterEditors'
import { formatJson } from '../../utils/json'

const formats = [['  ', '2 空格'], ['    ', '4 空格'], ['\t', 'Tab'], ['', '压缩']] as const

export default function JsonTool() {
  const [input, setInput] = useState('')
  const [indent, setIndent] = useState<string>(formats[0][0])
  const { output, error } = useMemo(() => {
    try {
      return { output: input.trim() ? formatJson(input, indent) : '' }
    } catch (e) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, indent])

  return (
    <section aria-label="JSON 格式化">
      <ToolHeader onClear={() => setInput('')}>
        <ModeSwitch label="缩进方式" compact value={indent} onChange={setIndent}
          options={formats} />
      </ToolHeader>
      <ConverterEditors input={input} onInput={setInput} output={output} error={error} rows={12}
        inputLabel="原始 JSON" outputLabel={indent ? '格式化结果' : '压缩结果'} placeholder="输入或粘贴 JSON" />
    </section>
  )
}

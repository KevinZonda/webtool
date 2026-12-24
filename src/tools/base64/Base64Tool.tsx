import { useMemo, useState } from 'react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { decode, encode } from '../../utils/base64'
import { ConverterEditors } from '../../components/ConverterEditors'

export default function Base64Tool() {
  const [decoding, setDecoding] = useState(false)
  const [input, setInput] = useState('')
  const { output, error } = useMemo(() => {
    try {
      return { output: decoding ? decode(input) : encode(input) }
    } catch (e) {
      return { output: '', error: (e as Error).message }
    }
  }, [decoding, input])

  function swap() {
    setInput(output)
    setDecoding(!decoding)
  }

  return (
    <section aria-label="Base64 转换">
      <ToolHeader onClear={() => setInput('')}>
        <ModeSwitch label="转换方向" value={decoding} onChange={setDecoding}
          options={[[false, '编码'], [true, '解码']]} />
      </ToolHeader>
      <ConverterEditors input={input} onInput={setInput} output={output} error={error} rows={10} onSwap={swap}
        inputLabel={decoding ? 'Base64' : '原始文本'} outputLabel={decoding ? '解码结果' : 'Base64 编码结果'}
        placeholder={decoding ? '输入或粘贴 Base64 字符串' : '输入或粘贴要编码的文本'}
        outputPlaceholder="转换结果将自动显示在这里" />
    </section>
  )
}

import { useMemo, useState } from 'react'
import { Link, Textarea } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { decode, encode } from './base64'
import { CopyButton } from './CopyButton'

export function Base64Tool() {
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
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="转换方向">
          <button aria-pressed={!decoding} onClick={() => setDecoding(false)}>编码</button>
          <button aria-pressed={decoding} onClick={() => setDecoding(true)}>解码</button>
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors">
        <Textarea label={decoding ? 'Base64' : '原始文本'} labelSize="s" rows={10} spellCheck={false}
          autoCapitalize="off" autoComplete="off" value={input} onChange={e => setInput(e.target.value)}
          placeholder={decoding ? '输入或粘贴 Base64 字符串' : '输入或粘贴要编码的文本'}
          aria-invalid={!!error} aria-describedby={error ? 'decode-error' : undefined} />
        <button className="swap" aria-label="交换输入和输出" title="交换输入和输出" disabled={!output} onClick={swap}>
          <ArrowLeftRight size={22} />
        </button>
        <Textarea label={decoding ? '解码结果' : 'Base64 编码结果'} labelSize="s" rows={10} spellCheck={false}
          value={output} placeholder="转换结果将自动显示在这里" readOnly />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" id="decode-error" role="alert">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

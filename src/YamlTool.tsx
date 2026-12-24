import { useMemo, useState } from 'react'
import { Link, Textarea } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { convertMarkup } from './markup'
import './markup.css'

export function YamlTool() {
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
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="转换方向">
          <button aria-pressed={from === 'JSON'} onClick={() => setFrom('JSON')}>JSON → YAML</button>
          <button aria-pressed={from === 'YAML'} onClick={() => setFrom('YAML')}>YAML → JSON</button>
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors">
        <Textarea label={from + ' 输入'} labelSize="s" rows={12} spellCheck={false} value={input}
          autoCapitalize="off" autoComplete="off" onChange={e => setInput(e.target.value)}
          placeholder={'输入或粘贴 ' + from} aria-invalid={!!error} aria-describedby={error ? 'yaml-error' : undefined} />
        <button className="swap" aria-label="交换输入和输出" title="交换输入和输出" disabled={!output}
          onClick={() => { setFrom(to); setInput(output) }}>
          <ArrowLeftRight size={22} />
        </button>
        <Textarea label={to + ' 结果'} labelSize="s" rows={12} spellCheck={false} readOnly
          value={output} placeholder="结果将自动显示在这里" />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" role="alert" id="yaml-error">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

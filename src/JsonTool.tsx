import { useMemo, useState } from 'react'
import { Link, Textarea } from '@kevinzonda/design'
import { Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { formatJson } from './json'

const formats = [
  { label: '2 空格', indent: '  ' },
  { label: '4 空格', indent: '    ' },
  { label: 'Tab', indent: '\t' },
  { label: '压缩', indent: '' },
]

export function JsonTool() {
  const [input, setInput] = useState('')
  const [indent, setIndent] = useState(formats[0].indent)
  const { output, error } = useMemo(() => {
    try {
      return { output: input.trim() ? formatJson(input, indent) : '' }
    } catch (e) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, indent])

  return (
    <section aria-label="JSON 格式化">
      <div className="section-heading codec-heading">
        <div className="mode json-mode" role="group" aria-label="缩进方式">
          {formats.map(format => (
            <button key={format.label} aria-pressed={indent === format.indent} onClick={() => setIndent(format.indent)}>
              {format.label}
            </button>
          ))}
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors pair">
        <Textarea label="原始 JSON" labelSize="s" rows={12} spellCheck={false}
          autoCapitalize="off" autoComplete="off" value={input} onChange={e => setInput(e.target.value)}
          placeholder="输入或粘贴 JSON" aria-invalid={!!error} aria-describedby={error ? 'json-error' : undefined} />
        <Textarea label={indent ? '格式化结果' : '压缩结果'} labelSize="s" rows={12} spellCheck={false}
          value={output} placeholder="结果将自动显示在这里" readOnly />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" id="json-error" role="alert">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

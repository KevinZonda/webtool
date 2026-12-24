import { useEffect, useRef, useState } from 'react'
import { Link } from '@kevinzonda/design'
import { Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { hashData, type Digest } from './hash'
import './hashregex.css'

export function HashTool() {
  const [fileMode, setFileMode] = useState(false)
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const [results, setResults] = useState<Digest[]>([])
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(false)
  const [expected, setExpected] = useState('')
  const source = fileMode ? file : text
  const match = results.find(entry => entry.value === expected.trim().toLowerCase())

  useEffect(() => {
    setResults([])
    setError(false)
    setProgress(0)
    if (!source) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      hashData(source, controller.signal, setProgress).then(data => {
        if (!controller.signal.aborted) setResults(data)
      }).catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    }, 120)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [source])

  function clear() {
    setFile(null)
    if (picker.current) picker.current.value = ''
    setText('')
    setExpected('')
  }

  return (
    <section className="utility hash-tool" aria-label="计算摘要">
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="输入类型">
          <button aria-pressed={!fileMode} onClick={() => setFileMode(false)}>文本</button>
          <button aria-pressed={fileMode} onClick={() => setFileMode(true)}>文件</button>
        </div>
        <Link onClick={clear}><Trash2 size={16} />清空</Link>
      </div>
      <div hidden={fileMode}>
        <label className="tool-field">原始文本（UTF-8）
          <textarea spellCheck={false} autoCapitalize="off" rows={4} value={text}
            onChange={e => setText(e.target.value)} placeholder="输入或粘贴文本，自动计算四种摘要" />
        </label>
      </div>
      <div hidden={!fileMode}>
        <label className="tool-field">选择本地文件
          <input ref={picker} type="file" onChange={e => setFile(e.target.files?.[0] ?? null)} />
        </label>
      </div>
      {error ? <p className="warning" role="alert">无法计算摘要，请检查输入并重试。</p>
        : source && !results.length && <p role="status">正在计算摘要… {progress}%</p>}
      {results.length > 0 && (
        <div>
          <dl className="hash-digests">
            {results.map(({ name, value }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd><code>{value}</code><CopyButton value={value} label={'复制 ' + name} /></dd>
              </div>
            ))}
          </dl>
          <label className="tool-field">核对摘要（可选）
            <input value={expected} onChange={e => setExpected(e.target.value)} placeholder="粘贴预期的十六进制摘要" spellCheck={false} />
          </label>
          {expected.trim() && <p role="status" className={match ? 'hash-match' : 'warning'}>
            {match ? `与 ${match.name} 摘要一致` : '与四种摘要均不一致'}
          </p>}
        </div>
      )}
    </section>
  )
}

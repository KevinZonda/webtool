import { useEffect, useRef, useState } from 'react'
import { Alert, FileUpload, Input, Paragraph, Progress, SummaryList, Textarea } from '@kevinzonda/design'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { CopyButton } from '../../components/CopyButton'
import { hashData, type Digest } from './hash'
import './hash.css'

export default function HashTool() {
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
      <ToolHeader onClear={clear}>
        <ModeSwitch label="输入类型" value={fileMode} onChange={setFileMode}
          options={[[false, '文本'], [true, '文件']]} />
      </ToolHeader>
      <div hidden={fileMode}>
        <Textarea label="原始文本（UTF-8）" labelSize="s" spellCheck={false} autoCapitalize="off" rows={4}
          value={text} onChange={e => setText(e.target.value)} placeholder="输入或粘贴文本，自动计算四种摘要" />
      </div>
      <div hidden={!fileMode}>
        <FileUpload label="选择本地文件" ref={picker} onChange={e => setFile(e.target.files?.[0] ?? null)} />
      </div>
      {error ? <Alert type="error">无法计算摘要，请检查输入并重试。</Alert>
        : source && !results.length && (
          <div role="status">
            正在计算摘要… <span className="govuk-visually-hidden">{progress}%</span>
            <Progress percent={progress} aria-hidden="true" />
          </div>
        )}
      {results.length > 0 && (
        <div>
          <SummaryList className="hash-digests" items={results.map(({ name, value }) => ({
            key: name,
            value: <><code>{value}</code><CopyButton value={value} label={'复制 ' + name} /></>,
          }))} />
          <Input label="核对摘要（可选）" labelSize="s" value={expected} onChange={e => setExpected(e.target.value)}
            placeholder="粘贴预期的十六进制摘要" spellCheck={false} />
          {expected.trim() && <Paragraph role="status" variant="s" className={match ? 'hash-match' : 'warning'}>
            {match ? `与 ${match.name} 摘要一致` : '与四种摘要均不一致'}
          </Paragraph>}
        </div>
      )}
    </section>
  )
}

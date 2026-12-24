import { Fragment, useEffect, useState } from 'react'
import { Link } from '@kevinzonda/design'
import { Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import type { RegexMatch, RegexResponse } from './regex'
import './hashregex.css'

const modifiers = { g: '全局', i: '忽略大小写', m: '多行', s: '点号匹配换行', u: 'Unicode', y: '粘连' }

function Highlight({ text, matches }: { text: string, matches: RegexMatch[] }) {
  return (
    <pre className="tool-output regex-preview">
      {matches.map(({ start, end }, i) => (
        <Fragment key={start}>
          {text.slice(matches[i - 1]?.end ?? 0, start)}
          <mark title={`匹配 ${i + 1}`}>{text.slice(start, end)}</mark>
        </Fragment>
      ))}
      {text.slice(matches.at(-1)?.end ?? 0)}
    </pre>
  )
}

export function RegexTool() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState('g')
  const [text, setText] = useState('')
  const [replacing, setReplacing] = useState(false)
  const [replacement, setReplacement] = useState('')
  const [response, setResponse] = useState<RegexResponse>()
  const [index, setIndex] = useState(0)
  const matches = response && 'matches' in response ? response.matches : []
  const current = matches[index]
  const output = response && 'output' in response ? response.output : undefined

  useEffect(() => {
    setResponse(undefined)
    setIndex(0)
    if (!pattern) return

    let worker: Worker | undefined
    let timeout: number
    const timer = window.setTimeout(() => {
      const done = (result: RegexResponse) => {
        clearTimeout(timeout)
        worker?.terminate()
        setResponse(result)
      }
      try {
        worker = new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' })
        worker.onmessage = e => done(e.data)
        worker.onerror = () => done({ error: '匹配失败，请检查表达式或刷新页面。' })
        timeout = window.setTimeout(() => done({ error: '执行超时，请简化表达式或缩短文本。' }), 2000)
        worker.postMessage({ pattern, flags, text, replacement: replacing ? replacement : undefined })
      } catch {
        done({ error: '浏览器无法启动匹配线程。' })
      }
    }, 140)

    return () => {
      clearTimeout(timer)
      clearTimeout(timeout)
      worker?.terminate()
    }
  }, [pattern, flags, text, replacing, replacement])

  function clear() {
    setPattern('')
    setText('')
    setFlags('g')
    setReplacement('')
  }

  return (
    <section className="utility regex-tool" aria-label="正则表达式测试">
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="操作">
          <button aria-pressed={!replacing} onClick={() => setReplacing(false)}>匹配</button>
          <button aria-pressed={replacing} onClick={() => setReplacing(true)}>替换</button>
        </div>
        <Link onClick={clear}><Trash2 size={16} />清空</Link>
      </div>
      <label className="tool-field">正则表达式
        <input value={pattern} onChange={e => setPattern(e.target.value)} autoComplete="off" spellCheck={false}
          autoCapitalize="off" placeholder="输入 JavaScript 表达式，无需首尾斜杠" />
      </label>
      <div className="tool-bar regex-flags" role="group" aria-label="修饰符">
        {Object.entries(modifiers).map(([key, label]) => (
          <label key={key}>
            <input type="checkbox" checked={flags.includes(key)}
              onChange={e => setFlags(e.target.checked ? flags + key : flags.replace(key, ''))} />
            <code>{key}</code> {label}
          </label>
        ))}
      </div>
      {replacing && (
        <label className="tool-field">替换为
          <input value={replacement} onChange={e => setReplacement(e.target.value)} spellCheck={false}
            placeholder="可引用 $1、$2 或 $<名称>，留空删除匹配内容" />
        </label>
      )}
      <div className="tool-grid">
        <label className="tool-field">测试文本
          <textarea rows={6} spellCheck={false} value={text} onChange={e => setText(e.target.value)}
            placeholder="输入或粘贴待匹配的文本" />
        </label>
        <div className="tool-field">
          <strong role="status">匹配结果{response && 'matches' in response && `（${matches.length} 项）`}</strong>
          {response && 'error' in response ? <p className="warning" role="alert">{response.error}</p>
            : <Highlight text={text} matches={matches} />}
        </div>
      </div>
      {current && Object.keys(current.groups).length > 0 && (
        <div className="regex-groups">
          <label className="tool-field">捕获组
            <select value={index} onChange={e => setIndex(Number(e.target.value))}>
              {matches.map((match, i) => (
                <option key={i} value={i}>匹配 {i + 1} · 位置 {match.start}–{match.end}</option>
              ))}
            </select>
          </label>
          <dl>{Object.entries(current.groups).map(([key, value]) => (
            <div key={key}>
              <dt>{/^\d+$/.test(key) ? '$' + key : `$<${key}>`}</dt>
              <dd>{value === undefined ? '未匹配' : value || '空字符串'}</dd>
            </div>
          ))}</dl>
        </div>
      )}
      {replacing && (
        <>
          <label className="tool-field">替换结果
            <textarea rows={4} value={output ?? ''} readOnly spellCheck={false} />
          </label>
          <div className="codec-bottom"><CopyButton label="复制结果" value={output ?? ''} /></div>
        </>
      )}
    </section>
  )
}

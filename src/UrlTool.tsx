import { useMemo, useState } from 'react'
import { Link, Textarea } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { convertUrl, parseQuery, type UrlFormat } from './encoding'
import './encoding.css'

const modes = { encode: '编码', decode: '解码', query: '解析参数' }
const formats = {
  component: { name: 'URL 组件', hint: '适用于单个参数值或路径片段，空格编码为 %20。' },
  url: { name: '完整 URL', hint: '保留 URL 中的分隔符，例如 /、?、= 和 &。' },
  form: { name: '表单参数', hint: '空格编码为 +，加号编码为 %2B。' },
}

export function UrlTool() {
  const [mode, setMode] = useState<keyof typeof modes>('encode')
  const [format, setFormat] = useState<UrlFormat>('component')
  const [input, setInput] = useState('')
  const query = mode === 'query'
  const decoding = mode === 'decode'
  const { output, error } = useMemo(() => {
    try {
      if (query) return { output: input.trim() ? JSON.stringify(parseQuery(input), null, 2) : '' }
      return { output: convertUrl(input, format, decoding) }
    } catch (e) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, format, query, decoding])

  function swap() {
    setInput(output)
    setMode(decoding ? 'encode' : 'decode')
  }

  return (
    <section className="utility encoding-tool" aria-label="URL 编解码">
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="操作">
          {(Object.keys(modes) as Array<keyof typeof modes>).map(key =>
            <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{modes[key]}</button>
          )}
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="encoding-options">
        {query
          ? <span>支持完整 URL 或查询字符串。重复参数会合并为数组，加号会解码为空格。</span>
          : <>
              <select className="govuk-select" aria-label="处理方式" value={format}
                onChange={e => setFormat(e.target.value as UrlFormat)}>
                {Object.entries(formats).map(([value, { name }]) =>
                  <option key={value} value={value}>{name}</option>
                )}
              </select>
              <span>{formats[format].hint}</span>
            </>}
      </div>
      <div className={query ? 'editors pair' : 'editors'}>
        <Textarea label={query ? 'URL 或查询字符串' : decoding ? '已编码文本' : '原始文本'}
          placeholder={query ? '例如 ?q=hello+world&tag=a&tag=b' : '输入或粘贴文本'}
          labelSize="s" rows={9} spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off"
          value={input} onChange={e => setInput(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? 'url-error' : undefined} />
        {!query && <button className="swap" aria-label="交换输入和输出" title="交换输入和输出"
          disabled={!output} onClick={swap}><ArrowLeftRight size={22} /></button>}
        <Textarea label={query ? '查询参数（JSON）' : decoding ? '解码结果' : '编码结果'} labelSize="s"
          rows={9} spellCheck={false} value={output} placeholder="结果将自动显示在这里" readOnly />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" id="url-error" role="alert">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </section>
  )
}

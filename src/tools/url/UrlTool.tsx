import { useMemo, useState } from 'react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { ConverterEditors } from '../../components/ConverterEditors'
import { convertUrl, parseQuery, type UrlFormat } from './url'
import '../../styles/encoding.css'

const modes = [['encode', '编码'], ['decode', '解码'], ['query', '解析参数']] as const
const formats = {
  component: { name: 'URL 组件', hint: '适用于单个参数值或路径片段，空格编码为 %20。' },
  url: { name: '完整 URL', hint: '保留 URL 中的分隔符，例如 /、?、= 和 &。' },
  form: { name: '表单参数', hint: '空格编码为 +，加号编码为 %2B。' },
}

export default function UrlTool() {
  const [mode, setMode] = useState<typeof modes[number][0]>('encode')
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
      <ToolHeader onClear={() => setInput('')}>
        <ModeSwitch label="操作" value={mode} onChange={setMode}
          options={modes} />
      </ToolHeader>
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
      <ConverterEditors input={input} onInput={setInput} output={output} error={error} rows={9} onSwap={query ? undefined : swap}
        inputLabel={query ? 'URL 或查询字符串' : decoding ? '已编码文本' : '原始文本'}
        outputLabel={query ? '查询参数（JSON）' : decoding ? '解码结果' : '编码结果'}
        placeholder={query ? '例如 ?a=1&a=2' : '输入或粘贴文本'} />
    </section>
  )
}

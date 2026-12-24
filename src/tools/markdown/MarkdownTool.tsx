import { useMemo, useState } from 'react'
import { Button, Textarea } from '@kevinzonda/design'
import { Download } from 'lucide-react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { CopyButton } from '../../components/CopyButton'
import { documentHtml, downloadDocument, renderMarkdown } from './document'
import '../../styles/markup.css'

export default function MarkdownTool() {
  const [input, setInput] = useState('')
  const [source, setSource] = useState(false)
  const { html, preview, error } = useMemo(() => {
    try {
      const html = renderMarkdown(input)
      return { html, preview: documentHtml(html, true) }
    } catch {
      return { html: '', error: '无法渲染这段 Markdown，请检查格式或减少嵌套层级。' }
    }
  }, [input])

  return (
    <section className="utility wt-markup" aria-label="Markdown 编辑器">
      <ToolHeader onClear={() => setInput('')}>
        <ModeSwitch label="显示方式" value={source} onChange={setSource}
          options={[[false, '预览'], [true, 'HTML']]} />
      </ToolHeader>
      <div className="editors pair">
        <Textarea label="Markdown" labelSize="s" rows={13} spellCheck={false}
          autoCapitalize="off" autoComplete="off" value={input} onChange={e => setInput(e.target.value)}
          placeholder="输入或粘贴 Markdown，支持 LaTeX 公式" />
        {source ? (
          <Textarea label="HTML 源码" labelSize="s" rows={13} spellCheck={false} value={html}
            placeholder="HTML 片段将自动显示在这里" readOnly />
        ) : (
          <div className="wt-markup-preview">
            <div className="govuk-label govuk-label--s">实时预览</div>
            {html ? <iframe title="Markdown 实时预览" sandbox="" srcDoc={preview} /> :
              <div className="wt-markup-empty">预览将自动显示在这里</div>}
          </div>
        )}
      </div>
      {error && <p className="warning" role="alert">{error}</p>}
      <div className="wt-markup-actions">
        <Button variant="secondary" disabled={!html} icon={<Download size={18} />}
          onClick={() => downloadDocument(html)}>导出 HTML</Button>
        <CopyButton label="复制 HTML" value={html} />
      </div>
      <p className="wt-markup-note">行内公式用 <code>$…$</code>，独立公式用 <code>$$…$$</code>。复制和导出 HTML 均保留公式。<br />原始 HTML 按文本显示，图片仅显示说明。</p>
    </section>
  )
}

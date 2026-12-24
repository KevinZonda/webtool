import { useMemo, useState } from 'react'
import { Button, Link, Textarea } from '@kevinzonda/design'
import { Download, Trash2 } from 'lucide-react'
import DOMPurify from 'dompurify'
import { markdown } from './markdown'
import { CopyButton } from './CopyButton'
import './markup.css'

function renderMarkdown(text: string) {
  const raw = markdown.parse(text, { async: false })
  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'del', 'code',
      'pre', 'blockquote', 'br', 'hr', 'a', 'ul', 'ol', 'li', 'input', 'table', 'thead',
      'tbody', 'tr', 'th', 'td',
      'math', 'mrow', 'mi', 'mo', 'mn', 'ms', 'mtext', 'mspace', 'mfrac', 'msqrt', 'mroot',
      'msub', 'msup', 'msubsup', 'munder', 'mover', 'munderover', 'mtable', 'mtr', 'mtd',
      'mstyle', 'menclose', 'mpadded', 'mphantom', 'mmultiscripts', 'mprescripts'],
    ALLOWED_ATTR: ['href', 'title', 'start', 'align', 'checked', 'disabled', 'type',
      'xmlns', 'display', 'displaystyle', 'scriptlevel', 'mathvariant', 'mathcolor', 'mathbackground',
      'mathsize', 'stretchy', 'fence', 'symmetric', 'largeop', 'movablelimits', 'accent', 'accentunder',
      'linethickness', 'lspace', 'rspace', 'width', 'height', 'depth', 'voffset', 'notation', 'minsize',
      'maxsize', 'columnalign', 'columnspacing', 'rowspacing', 'rowalign', 'columnlines', 'rowlines'],
    ADD_FORBID_CONTENTS: ['annotation'],
    ALLOW_DATA_ATTR: false,
  })
}

// Keep the preview and downloaded document self-contained. Only the downloaded
// document has navigable links.
function documentHtml(body: string, preview = false) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Markdown · WebTool</title>
<style>
body{font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere;max-width:48rem;margin:auto;padding:1rem;color:#0b0c0c}
math{font-size:1.1em}math[display="block"]{margin:1em 0;overflow-x:auto;padding:.25em 0}
body>:first-child{margin-top:0}
h1,h2,h3,h4,h5,h6{line-height:1.25}h1{font-size:1.7rem}h2{font-size:1.4rem}
a{color:#0f7a52;text-decoration:underline}
code,pre{background:#f1f4f3;font-size:.94rem}pre{padding:1rem;overflow:auto}
blockquote{margin-left:0;padding-left:1rem;border-left:4px solid #0f7a52}
table{border-collapse:collapse;display:block;overflow:auto}td,th{padding:5px 10px;border:1px solid #b1b4b6}
</style>
</head>
<body>
${preview ? DOMPurify.sanitize(body, { FORBID_ATTR: ['href'] }) : body}
</body>
</html>`
}

function download(html: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([documentHtml(html)], { type: 'text/html;charset=utf-8' }))
  link.download = 'markdown.html'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function MarkdownTool() {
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
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="显示方式">
          <button aria-pressed={!source} onClick={() => setSource(false)}>预览</button>
          <button aria-pressed={source} onClick={() => setSource(true)}>HTML</button>
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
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
          onClick={() => download(html)}>导出 HTML</Button>
        <CopyButton label="复制 HTML" value={html} />
      </div>
      <p className="wt-markup-note">行内公式用 <code>$…$</code>，独立公式用 <code>$$…$$</code>。复制和导出 HTML 均保留公式。<br />原始 HTML 按文本显示，图片仅显示说明。</p>
    </section>
  )
}

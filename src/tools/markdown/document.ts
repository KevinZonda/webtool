import DOMPurify from 'dompurify'
import { markdown } from './markdown'
import { downloadBlob } from '../../utils/download'

export function renderMarkdown(text: string) {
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
export function documentHtml(body: string, preview = false) {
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

export function downloadDocument(html: string) {
  downloadBlob(new Blob([documentHtml(html)], { type: 'text/html;charset=utf-8' }), 'markdown.html')
}

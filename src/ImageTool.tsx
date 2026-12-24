import { useEffect, useRef, useState } from 'react'
import { Button, Link } from '@kevinzonda/design'
import { Download, ImageUp, RotateCcw, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { asImageBlob, formatBytes, imageTypes, parseImageBase64, renderImage, scaledSize, type OutputType } from './image'
import './image.css'

type Source = { id: number, bitmap: ImageBitmap, blob: Blob, name: string }

function Base64Output({ source, output }: { source: Blob, output?: Blob }) {
  const [expanded, setExpanded] = useState(false)
  const [original, setOriginal] = useState(true)
  const [prefix, setPrefix] = useState(false)
  const [error, setError] = useState(false)
  const [url, setUrl] = useState('')
  const selected = original ? source : output
  useEffect(() => {
    setUrl('')
    setError(false)
    if (!expanded || !selected) return
    const reader = new FileReader()
    reader.onload = () => setUrl(String(reader.result))
    reader.onerror = () => setError(true)
    reader.readAsDataURL(selected)
    return () => reader.abort()
  }, [expanded, selected])
  const value = prefix ? url : url.slice(url.indexOf(',') + 1)
  return (
    <details onToggle={e => setExpanded(e.currentTarget.open)}>
      <summary>图片转 Base64</summary>
      <div className="tool-bar">
        <div className="mode" role="group" aria-label="编码来源">
          <button aria-pressed={original} onClick={() => setOriginal(true)}>原图</button>
          <button aria-pressed={!original} onClick={() => setOriginal(false)}>处理后</button>
        </div>
        <label><input type="checkbox" checked={prefix} onChange={e => setPrefix(e.target.checked)} /> 包含 Data URL 前缀</label>
      </div>
      {error && <p role="alert" className="warning">无法读取图片编码。</p>}
      <label className="tool-field">
        <span className="govuk-visually-hidden">Base64 结果</span>
        <textarea rows={4} readOnly value={value} spellCheck={false} placeholder="等待图片编码" />
      </label>
      <CopyButton label="复制编码" value={value} />
    </details>
  )
}

function ImageEditor({ source }: { source: Source }) {
  const { bitmap, blob, name } = source
  const [size, setSize] = useState({ width: bitmap.width, height: bitmap.height })
  const [locked, setLocked] = useState(true)
  const [format, setFormat] = useState<OutputType>(blob.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp')
  const [quality, setQuality] = useState(85)
  const [output, setOutput] = useState<{ blob: Blob, url: string }>()
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let url = ''
    setError('')
    setOutput(undefined)
    const timer = setTimeout(async () => {
      try {
        const blob = await renderImage(bitmap, size, format, quality)
        if (!active) return
        url = URL.createObjectURL(blob)
        setOutput({ blob, url })
      } catch (err) {
        if (active) setError((err as Error).message)
      }
    }, 120)
    return () => {
      active = false
      clearTimeout(timer)
      if (url) URL.revokeObjectURL(url)
    }
  }, [bitmap, size, format, quality])

  function resize(axis: 'width' | 'height', value: number) {
    if (locked && value > 0 && Number.isInteger(value)) setSize(scaledSize(bitmap, axis, value))
    else setSize({ ...size, [axis]: value })
  }

  const download = name.replace(/\.[^.]+$/, '') + '-output.' + format.slice(6)
  return (
    <>
      <div className="tool-grid image-workspace">
        <div className="image-settings">
          <strong>原图 · {bitmap.width} × {bitmap.height} · {formatBytes(blob.size)}</strong>
          <div className="image-dimensions">
            <label className="tool-field">宽度（px）
              <input type="number" min="1" inputMode="numeric" value={size.width || ''}
                onChange={e => resize('width', Number(e.target.value))} />
            </label>
            <label className="tool-field">高度（px）
              <input type="number" min="1" inputMode="numeric" value={size.height || ''}
                onChange={e => resize('height', Number(e.target.value))} />
            </label>
          </div>
          <div className="tool-bar">
            <label><input type="checkbox" checked={locked} onChange={e => {
              setLocked(e.target.checked)
              if (e.target.checked) setSize(scaledSize(bitmap, 'width', size.width || bitmap.width))
            }} /> 锁定宽高比</label>
            <Link onClick={() => setSize({ width: bitmap.width, height: bitmap.height })}><RotateCcw size={15} /> 原始尺寸</Link>
          </div>
          <div className="mode" role="group" aria-label="输出格式">
            {(Object.keys(imageTypes) as OutputType[]).map(type =>
              <button key={type} aria-pressed={type === format} onClick={() => setFormat(type)}>{imageTypes[type]}</button>
            )}
          </div>
          {format === 'image/png' ? <span>PNG 使用无损压缩。</span> : (
            <label className="image-quality">图片质量 {quality}%
              <input type="range" min={1} max={100} value={quality} onChange={e => setQuality(Number(e.target.value))} />
            </label>
          )}
          <small>动图仅处理首帧。{format === 'image/jpeg' && 'JPEG 的透明区域将填充为白色。'}</small>
        </div>
        <div className="image-result">
          <div className="image-preview">
            {error ? <p role="alert" className="warning">{error}</p> :
              output ? <img src={output.url} alt="处理结果预览" /> : <span role="status">正在处理图片…</span>}
          </div>
          {output && (
            <div className="tool-bar">
              <strong>{imageTypes[format]} · {formatBytes(output.blob.size)}</strong>
              <Button href={output.url} download={download} icon={<Download size={18} />}>下载图片</Button>
            </div>
          )}
        </div>
      </div>
      <Base64Output source={blob} output={output?.blob} />
    </>
  )
}

export function ImageTool() {
  const root = useRef<HTMLElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const request = useRef(0)
  const [source, setSource] = useState<Source>()
  const [base64, setBase64] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function clear() {
    request.current++
    setSource(undefined)
    setError('')
    setText('')
    setLoading(false)
  }

  async function open(file: File | string) {
    const id = ++request.current
    setLoading(true)
    setError('')
    try {
      const blob = await asImageBlob(typeof file === 'string' ? parseImageBase64(file) : file)
      if (id !== request.current) return
      const bitmap = await createImageBitmap(blob)
      if (id !== request.current) {
        bitmap.close()
        return
      }
      setSource({ id, bitmap, blob, name: typeof file === 'string' ? 'image' : file.name })
      setText('')
    } catch (err) {
      if (id === request.current) setError(err instanceof DOMException ? '浏览器无法读取图片，请检查文件是否完整。' : (err as Error).message)
    } finally {
      if (id === request.current) setLoading(false)
    }
  }

  useEffect(() => () => source?.bitmap.close(), [source])
  useEffect(() => {
    function paste(event: ClipboardEvent) {
      if (!root.current?.getClientRects().length) return
      const file = event.clipboardData?.files[0]
      if (file) {
        event.preventDefault()
        void open(file)
      }
    }
    document.addEventListener('paste', paste)
    return () => {
      request.current++
      document.removeEventListener('paste', paste)
    }
  }, [])

  return (
    <section className="utility image-tool" ref={root} aria-label="图片处理"
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        if (file) void open(file)
      }}>
      <input type="file" ref={picker} hidden accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif"
        onChange={e => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void open(file)
        }} />
      <div className="section-heading codec-heading">
        {source ? <strong>{source.name}</strong> :
          <div className="mode" role="group" aria-label="输入类型">
            <button aria-pressed={!base64} onClick={() => { setBase64(false); setError('') }}>图片文件</button>
            <button aria-pressed={base64} onClick={() => { setBase64(true); setError('') }}>Base64</button>
          </div>}
        <div className="tool-bar">
          {source && <Link onClick={() => picker.current?.click()}>更换图片</Link>}
          <Link onClick={clear}><Trash2 size={16} />清空</Link>
        </div>
      </div>
      {loading && <p role="status">正在读取图片…</p>}
      {error && <p role="alert" className="warning">{error}</p>}
      {source ? <ImageEditor key={source.id} source={source} /> : base64 ? (
        <div className="image-input">
          <label className="tool-field">图片 Base64
            <textarea value={text} onChange={e => setText(e.target.value)} rows={7} spellCheck={false}
              placeholder="粘贴图片 Base64 或 data:image/...;base64,..."/>
          </label>
          <Button disabled={!text.trim() || loading} onClick={() => open(text)}>转为图片</Button>
        </div>
      ) : (
        <button className="image-drop" onClick={() => picker.current?.click()}>
          <ImageUp size={44} strokeWidth={1.6} />
          <strong>选择图片</strong>
          <span>也可以拖放文件或直接粘贴图片</span>
          <small>PNG、JPEG、WebP、GIF、BMP、AVIF</small>
        </button>
      )}
    </section>
  )
}

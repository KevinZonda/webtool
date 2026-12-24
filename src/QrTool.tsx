import { useEffect, useRef, useState } from 'react'
import { Button, Link, Textarea } from '@kevinzonda/design'
import { Download, ImageUp, QrCode, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { correctionLevels, generateQr, scanImage, type CorrectionLevel } from './qr'
import './qr.css'

function Generator({ text, setText }: { text: string, setText: (text: string) => void }) {
  const [level, setLevel] = useState<CorrectionLevel>('M')
  const [images, setImages] = useState<Awaited<ReturnType<typeof generateQr>>>()
  const [error, setError] = useState('')

  useEffect(() => {
    setImages(undefined)
    setError('')
    if (!text) return
    let active = true
    const timeout = window.setTimeout(async () => {
      try {
        const result = await generateQr(text, level)
        if (active) setImages(result)
      } catch {
        if (active) setError('无法生成二维码，请缩短内容或降低纠错级别。')
      }
    }, 120)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [text, level])

  return (
    <div className="editors pair">
      <div>
        <Textarea label="二维码内容" labelSize="s" rows={8} placeholder="输入文字、网址或其他内容"
          spellCheck={false} autoComplete="off" autoCapitalize="off" value={text}
          aria-invalid={!!error} aria-describedby={error ? 'qr-error' : undefined}
          onChange={event => setText(event.target.value)} />
        {error && <p className="warning" id="qr-error" role="alert">{error}</p>}
        <div className="tool-bar qr-options">
          <strong id="qr-level">纠错级别</strong>
          <div className="mode" role="group" aria-labelledby="qr-level">
            {correctionLevels.map(item => (
              <button key={item} aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>
            ))}
          </div>
        </div>
        <p className="qr-hint">从 L 到 H，纠错能力逐渐增强，可容纳的内容逐渐减少。</p>
      </div>
      <div>
        <h2 className="govuk-label govuk-label--s">二维码预览</h2>
        <div className="qr-preview">
          {images ? <img src={images.svg} alt="生成的二维码" /> : (
            <><QrCode size={48} aria-hidden="true" /><span>{text && !error ? '正在生成…' : '输入内容后自动生成'}</span></>
          )}
        </div>
        <div className="qr-downloads">
          {(['png', 'svg'] as const).map(format => (
            <Button key={format} href={images?.[format] ?? ''} download={'qrcode.' + format}
              disabled={!images} variant={format === 'png' ? 'primary' : 'secondary'} icon={<Download size={17} />}>
              下载 {format.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Scanner({ file, setFile }: { file: File | null, setFile: (file: File) => void }) {
  const picker = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState('')
  const previewImage = useRef<HTMLImageElement>(null)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    function paste(event: ClipboardEvent) {
      const image = Array.from(event.clipboardData?.files ?? []).find(item => item.type.startsWith('image/'))
      if (image) {
        event.preventDefault()
        setFile(image)
      }
    }
    document.addEventListener('paste', paste)
    return () => document.removeEventListener('paste', paste)
  }, [setFile])

  useEffect(() => {
    setResult('')
    setError('')
    setPreview('')
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件。')
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => {
      // Let the previous preview detach before releasing its image URL.
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
    }
  }, [file])

  async function read(image: HTMLImageElement) {
    try {
      const content = await scanImage(image)
      if (previewImage.current === image) setResult(content)
    } catch (error) {
      if (previewImage.current === image) setError((error as Error).message)
    }
  }

  return (
    <div className="editors pair">
      <div>
        <h2 className="govuk-label govuk-label--s">二维码图片</h2>
        <input ref={picker} type="file" accept="image/*" hidden onChange={event => {
          const picked = event.target.files?.[0]
          if (picked) setFile(picked)
          event.target.value = ''
        }} />
        <button className="qr-preview qr-picker" onClick={() => picker.current?.click()}
          onDragOver={event => event.preventDefault()} onDrop={event => {
            event.preventDefault()
            const dropped = event.dataTransfer.files[0]
            if (dropped) setFile(dropped)
          }}>
          {preview ? (
            <img key={preview} ref={previewImage} src={preview} alt=""
              onLoad={event => read(event.currentTarget)}
              onError={() => {
                setPreview('')
                setError('无法读取图片，请选择有效的图片文件。')
              }} />
          ) : <ImageUp size={40} aria-hidden="true" />}
          <strong>{preview ? '更换图片' : '选择图片'}</strong>
        </button>
        <p className="qr-hint">也可将图片拖入上方区域，或直接在此页粘贴。</p>
      </div>
      <div>
        <Textarea label="识别结果" labelSize="s" rows={8} value={result} readOnly spellCheck={false}
          placeholder={file && !result && !error ? '正在识别…' : '识别到的文本将显示在这里'} />
        {error && <p className="warning" role="alert">{error}</p>}
        <CopyButton label="复制结果" value={result} />
      </div>
    </div>
  )
}

export function QrTool() {
  const [scanning, setScanning] = useState(false)
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)

  return (
    <section className="utility qr-tool" aria-label="二维码工具">
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="二维码操作">
          <button aria-pressed={!scanning} onClick={() => setScanning(false)}>生成</button>
          <button aria-pressed={scanning} onClick={() => setScanning(true)}>识别</button>
        </div>
        <Link onClick={() => scanning ? setFile(null) : setText('')}><Trash2 size={16} />清空</Link>
      </div>
      {scanning ? <Scanner file={file} setFile={setFile} /> : <Generator text={text} setText={setText} />}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { Button, Link, Textarea } from '@kevinzonda/design'
import { Download, Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import type { FormulaRequest, FormulaResponse, FormulaImage } from './latex'
import './latex.css'

const examples = {
  求根公式: String.raw`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`,
  积分: String.raw`\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}`,
  求和: String.raw`\sum_{k=1}^{n} k = \frac{n(n+1)}{2}`,
  矩阵: String.raw`A = \begin{pmatrix}
a & b \\
c & d
\end{pmatrix}`,
  分段函数: String.raw`|x| = \begin{cases}
 x & x \ge 0 \\
 -x & x < 0
\end{cases}`,
}

function useFormula(source: string, engine: FormulaRequest['engine'], white: boolean) {
  const [response, setResponse] = useState<FormulaResponse>()
  const renderer = useRef<Worker | null>(null)

  useEffect(() => () => renderer.current?.terminate(), [])
  useEffect(() => {
    setResponse(undefined)
    if (!source.trim()) return

    let timeout: number
    let pending = false
    function stop() {
      clearTimeout(timeout)
      renderer.current?.terminate()
      renderer.current = null
    }
    const timer = window.setTimeout(() => {
      function fail() {
        stop()
        setResponse({ error: '未能启动公式渲染，请刷新页面重试。' })
      }
      try {
        const worker = renderer.current ??= new Worker(new URL('./latex.worker.ts', import.meta.url), { type: 'module' })
        pending = true
        worker.onmessage = (event: MessageEvent<FormulaResponse>) => {
          pending = false
          clearTimeout(timeout)
          setResponse(event.data)
        }
        worker.onerror = fail
        timeout = window.setTimeout(() => {
          stop()
          setResponse({ error: '渲染超时，请简化公式后重试。' })
        }, 8000)
        worker.postMessage({ source, engine, white })
      } catch {
        fail()
      }
    }, 160)
    return () => {
      clearTimeout(timer)
      if (pending) stop()
    }
  }, [source, engine, white])
  return response
}

async function downloadPng(image: HTMLImageElement, formula: FormulaImage, scale: number) {
  const width = formula.width * scale
  const height = formula.height * scale
  if (width > 16384 || height > 16384 || width * height > 40_000_000) {
    throw new Error('图片尺寸过大，请降低 PNG 倍率或下载 SVG。')
  }
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('浏览器无法创建画布。')
  ctx.drawImage(image, 0, 0, width, height)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('无法生成 PNG，请降低倍率重试。')
  const link = document.createElement('a')
  link.download = 'formula.png'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function LatexTool() {
  const [source, setSource] = useState(examples.求根公式)
  const [engine, setEngine] = useState<FormulaRequest['engine']>('MathJax')
  const [white, setWhite] = useState(false)
  const [scale, setScale] = useState(3)
  const [error, setError] = useState('')
  const image = useRef<HTMLImageElement>(null)
  const response = useFormula(source, engine, white)
  const result = response && 'svg' in response ? response : undefined
  const url = result ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(result.svg) : ''
  useEffect(() => setError(''), [response, scale])

  async function savePng() {
    if (!image.current || !result) return
    try {
      await downloadPng(image.current, result, scale)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section className="utility formula" aria-label="公式转图片">
      <div className="section-heading codec-heading">
        <div className="mode" role="group" aria-label="公式解析器">
          {(['MathJax', 'KaTeX'] as const).map(name =>
            <button key={name} aria-pressed={engine === name} onClick={() => setEngine(name)}>{name}</button>
          )}
        </div>
        <Link onClick={() => setSource('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors pair">
        <div>
          <Textarea label="LaTeX 源码" labelSize="s" rows={7} spellCheck={false} value={source}
            autoCapitalize="off" autoComplete="off" autoCorrect="off" placeholder="输入或粘贴 LaTeX 公式"
            aria-invalid={!!response && 'error' in response} onChange={e => setSource(e.target.value)} />
          <div className="tool-bar formula-examples" aria-label="公式示例">
            {Object.entries(examples).map(([name, value]) => (
              <Link key={name} onClick={() => setSource(value)}>{name}</Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="govuk-label govuk-label--s">公式预览</h2>
          <div className={'formula-preview' + (white ? ' white' : '')} aria-live="polite">
            {result ? <img ref={image} src={url} alt={source} onError={() => setError('无法显示图片，请检查公式。')} />
              : response && 'error' in response ? <p className="warning" role="alert">{response.error}</p>
              : source.trim() ? '正在渲染…' : '输入公式后自动预览'}
          </div>
          <div className="formula-meta">
            <span>{result && `PNG · ${result.width * scale} × ${result.height * scale} px`}</span>
            <CopyButton label="复制 SVG" value={result?.svg ?? ''} />
          </div>
        </div>
      </div>
      <div className="formula-export">
        <div className="tool-bar">
          <label>背景
            <select value={white ? 'white' : 'transparent'} onChange={e => setWhite(e.target.value === 'white')}>
              <option value="transparent">透明</option>
              <option value="white">白色</option>
            </select>
          </label>
          <label>PNG 倍率
            <select value={scale} onChange={e => setScale(Number(e.target.value))}>
              {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}×</option>)}
            </select>
          </label>
        </div>
        <div className="tool-bar">
          <Button icon={<Download size={18} />} disabled={!result} variant="secondary" href={url} download="formula.svg">下载 SVG</Button>
          <Button icon={<Download size={18} />} disabled={!result} onClick={savePng}>下载 PNG</Button>
        </div>
      </div>
      {error && <p className="warning" role="alert">{error}</p>}
      <p className="formula-hint">支持单条公式和多行公式环境。{engine === 'KaTeX' && 'KaTeX 负责解析，MathJax 负责排版。'}预览与导出使用同一份 SVG。</p>
    </section>
  )
}

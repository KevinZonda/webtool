import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, H2, Hint, Link, Loading, Select, Textarea } from '@kevinzonda/design'
import { Download } from 'lucide-react'
import { ToolHeader, ModeSwitch } from '../../components/ToolControls'
import { ToolError } from '../../components/ToolError'
import { CopyButton } from '../../components/CopyButton'
import { useWorkerTask } from '../../hooks/useWorkerTask'
import { downloadBlob } from '../../utils/download'
import { renderImage } from '../../utils/canvas'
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

const formulaTask = {
  create: () => new Worker(new URL('./latex.worker.ts', import.meta.url), { type: 'module' }),
  delayMs: 160,
  timeoutMs: 8000,
  timeoutMessage: '渲染超时，请简化公式后重试。',
  failureMessage: '未能启动公式渲染，请刷新页面重试。',
  reuse: true,
}

const backgrounds = [{ value: 'transparent', label: '透明' }, { value: 'white', label: '白色' }]
const scales = [1, 2, 3, 4].map(n => ({ value: String(n), label: n + '×' }))

async function downloadPng(image: HTMLImageElement, formula: FormulaImage, scale: number) {
  const width = formula.width * scale
  const height = formula.height * scale
  await image.decode()
  const blob = await renderImage(image, { width, height }, 'image/png')
  downloadBlob(blob, 'formula.png')
}

export default function LatexTool() {
  const [source, setSource] = useState(examples.求根公式)
  const [engine, setEngine] = useState<FormulaRequest['engine']>('MathJax')
  const [white, setWhite] = useState(false)
  const [scale, setScale] = useState(3)
  const [error, setError] = useState('')
  const image = useRef<HTMLImageElement>(null)
  const request = useMemo(() => source.trim() ? { source, engine, white } : null, [source, engine, white])
  const response = useWorkerTask<FormulaRequest, FormulaResponse>(request, formulaTask)
  const result = response && 'svg' in response ? response : undefined
  const renderError = response && 'error' in response ? response.error : undefined
  const url = result ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(result.svg) : ''
  useEffect(() => setError(''), [response, scale])

  async function savePng() {
    if (!image.current || !result) return
    try {
      await downloadPng(image.current, result, scale)
    } catch (e) {
      setError(e instanceof RangeError ? '图片尺寸过大，请降低 PNG 倍率或下载 SVG。' : (e as Error).message)
    }
  }

  return (
    <section className="utility formula" aria-label="公式转图片">
      <ToolHeader onClear={() => setSource('')}>
        <ModeSwitch label="公式解析器" value={engine} onChange={setEngine}
          options={[['MathJax', 'MathJax'], ['KaTeX', 'KaTeX']]} />
      </ToolHeader>
      <div className="editors pair">
        <div>
          <Textarea label="LaTeX 源码" labelSize="s" rows={7} spellCheck={false} value={source}
            autoCapitalize="off" autoComplete="off" autoCorrect="off" placeholder="输入或粘贴 LaTeX 公式"
            aria-invalid={!!renderError} aria-describedby={renderError ? 'formula-error' : undefined}
            onChange={e => setSource(e.target.value)} />
          <div className="tool-bar formula-examples" aria-label="公式示例">
            {Object.entries(examples).map(([name, value]) => (
              <Link key={name} onClick={() => setSource(value)}>{name}</Link>
            ))}
          </div>
        </div>
        <div>
          <H2 variant="s">公式预览</H2>
          <div className={'formula-preview' + (white ? ' white' : '')} aria-live="polite">
            {result ? <img ref={image} src={url} alt={source} onError={() => setError('无法显示图片，请检查公式。')} />
              : renderError ? <ToolError id="formula-error">{renderError}</ToolError>
              : source.trim() ? <Loading size="s" label="正在渲染…" delay={200} /> : '输入公式后自动预览'}
          </div>
          <div className="formula-meta">
            <span>{result && `PNG · ${result.width * scale} × ${result.height * scale} px`}</span>
            <CopyButton label="复制 SVG" value={result?.svg ?? ''} />
          </div>
        </div>
      </div>
      <div className="formula-export">
        <div className="tool-bar">
          <Select label="背景" labelSize="s" options={backgrounds} value={white ? 'white' : 'transparent'}
            onChange={value => setWhite(value === 'white')} />
          <Select label="PNG 倍率" labelSize="s" options={scales} value={String(scale)}
            onChange={value => setScale(Number(value))} />
        </div>
        <div className="tool-bar">
          <Button icon={<Download size={18} />} disabled={!result} variant="secondary" href={url} download="formula.svg">下载 SVG</Button>
          <Button icon={<Download size={18} />} disabled={!result} onClick={savePng}>下载 PNG</Button>
        </div>
      </div>
      {error && <ToolError>{error}</ToolError>}
      <Hint className="formula-hint">支持单条公式和多行公式环境。{engine === 'KaTeX' && 'KaTeX 负责解析，MathJax 负责排版。'}预览与导出使用同一份 SVG。</Hint>
    </section>
  )
}

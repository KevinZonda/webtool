import { useState } from 'react'
import { Input } from '@kevinzonda/design'
import { Check, Pipette } from 'lucide-react'
import { ToolError } from '../../components/ToolError'
import { CopyButton } from '../../components/CopyButton'
import { convertColor, formats, type Format } from './color'
import '../../styles/colorbase.css'

const palette = ['#0B0C0C', '#E83D43', '#F47C1B', '#FFD530', '#0F7A52', '#00A4A8', '#135CA5', '#7647BA']
const examples = { HEX: '#0F7A52', RGB: 'rgb(15, 122, 82)', HSL: 'hsl(158, 78%, 27%)', HSV: 'hsv(158, 88%, 48%)' }

export default function ColorTool() {
  const [source, setSource] = useState<{ format: Format, text: string }>({ format: 'HEX', text: examples.HEX })
  const color = convertColor(source.text, source.format)
  const pick = (text: string) => setSource({ format: 'HEX', text: text.toUpperCase() })

  return (
    <section className="utility cb-color" aria-label="颜色转换">
      <div className="cb-palette">
        <label className="cb-preview" style={{ backgroundColor: color?.HEX }}>
          <input type="color" aria-label="选择颜色" value={color?.HEX.toLowerCase() ?? examples.HEX.toLowerCase()}
            onChange={e => pick(e.target.value)} />
          <span><Pipette size={19} />选择颜色</span>
        </label>
        <div className="cb-swatches" role="group" aria-label="常用颜色">
          {palette.map(hex => (
            <button key={hex} title={hex} aria-label={hex} style={{ backgroundColor: hex }}
              aria-pressed={hex === color?.HEX} onClick={() => pick(hex)}>
              {hex === color?.HEX && <Check size={20} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>
      <div className="cb-fields">
        {formats.map(format => {
          const editing = format === source.format
          const invalid = editing && !color
          return (
            <div key={format} className="cb-row">
              <Input label={format} labelSize="s" autoComplete="off" spellCheck={false}
                placeholder={examples[format]} value={editing ? source.text : color?.[format] ?? ''}
                onChange={e => setSource({ format, text: e.target.value })}
                aria-invalid={invalid} aria-describedby={invalid ? 'color-error' : undefined} />
              <CopyButton value={color?.[format] ?? ''} label={'复制 ' + format} />
            </div>
          )
        })}
        {!color && <ToolError id="color-error">
          请输入有效的 {source.format} 色值，例如 {examples[source.format]}。
        </ToolError>}
      </div>
    </section>
  )
}

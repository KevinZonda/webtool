import { useState } from 'react'
import { Slider } from '@kevinzonda/design'
import { Minus, Plus } from 'lucide-react'

interface Props {
  id: string
  label: string
  unit: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

export function NumberControl({ id, label, unit, min, max, value, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null)

  function change(next: number) {
    setDraft(null)
    if (next !== value) onChange(next)
  }

  return (
    <div className="setting length">
      <label htmlFor={id}>{label}</label>
      <div className="range">
        <span>{min}</span>
        <Slider ariaLabel={label} min={min} max={max} value={value}
          tooltip="never" onChange={n => change(Number(n))} />
        <span>{max}</span>
      </div>
      <div className="stepper">
        <button aria-label={'减少' + unit} disabled={value === min} onClick={() => change(value - 1)}><Minus size={18} /></button>
        <input id={id} inputMode="numeric" type="number" min={min} max={max}
          value={draft ?? value} onFocus={e => e.target.select()}
          onChange={e => {
            const n = e.target.valueAsNumber
            if (Number.isInteger(n) && n >= min && n <= max) change(n)
            else setDraft(e.target.value)
          }}
          onBlur={() => {
            if (draft) change(Math.max(min, Math.min(max, Math.round(Number(draft)))))
            else setDraft(null)
          }}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
        <button aria-label={'增加' + unit} disabled={value === max} onClick={() => change(value + 1)}><Plus size={18} /></button>
      </div>
    </div>
  )
}

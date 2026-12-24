import type { ReactNode } from 'react'
import { Link } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'

interface ToolHeaderProps {
  children: ReactNode
  onClear: () => void
  actions?: ReactNode
}

export function ToolHeader({ children, onClear, actions }: ToolHeaderProps) {
  const clear = <Link onClick={onClear}><Trash2 size={16} />清空</Link>
  return (
    <div className="section-heading codec-heading">
      {children}
      {actions ? <div className="tool-bar">{actions}{clear}</div> : clear}
    </div>
  )
}

interface ModeSwitchProps<T> {
  label: string
  options: readonly (readonly [value: T, label: string])[]
  value: T
  onChange: (value: T) => void
  compact?: boolean
}

export function ModeSwitch<const T extends string | boolean>({ label, options, value, onChange, compact }: ModeSwitchProps<T>) {
  return (
    <div className={compact ? 'mode mode-compact' : 'mode'} role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={String(key)} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>
      ))}
    </div>
  )
}

interface SwapButtonProps {
  label?: string
  onClick: () => void
  disabled?: boolean
}

export function SwapButton({ label = '交换输入和输出', onClick, disabled }: SwapButtonProps) {
  return (
    <button type="button" className="swap" aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      <ArrowLeftRight size={22} />
    </button>
  )
}

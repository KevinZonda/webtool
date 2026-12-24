import { useId } from 'react'
import { Textarea } from '@kevinzonda/design'
import { CopyButton } from './CopyButton'
import { SwapButton } from './ToolControls'

interface ConverterEditorsProps {
  input: string
  output: string
  inputLabel: string
  outputLabel: string
  placeholder: string
  outputPlaceholder?: string
  rows: number
  error?: string
  onInput: (text: string) => void
  onSwap?: () => void
  allowEmptySwap?: boolean
}

export function ConverterEditors({
  input, output, inputLabel, outputLabel, placeholder, outputPlaceholder = '结果将自动显示在这里',
  rows, error, onInput, onSwap, allowEmptySwap,
}: ConverterEditorsProps) {
  const errorId = useId()
  return (
    <>
      <div className={onSwap ? 'editors' : 'editors pair'}>
        <Textarea label={inputLabel} labelSize="s" rows={rows} spellCheck={false}
          autoCapitalize="off" autoComplete="off" autoCorrect="off" placeholder={placeholder}
          value={input} onChange={e => onInput(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? errorId : undefined} />
        {onSwap && <SwapButton disabled={!allowEmptySwap && !output} onClick={onSwap} />}
        <Textarea label={outputLabel} labelSize="s" rows={rows} spellCheck={false}
          value={output} placeholder={outputPlaceholder} readOnly />
      </div>
      <div className="codec-bottom">
        {error && <p className="warning" id={errorId} role="alert">{error}</p>}
        <CopyButton label="复制结果" value={output} />
      </div>
    </>
  )
}

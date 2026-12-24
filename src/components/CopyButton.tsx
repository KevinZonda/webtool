import { useEffect, useState } from 'react'
import { Button } from '@kevinzonda/design'
import { Check, Copy } from 'lucide-react'
import { ToolError } from './ToolError'

export function CopyButton({ value, label }: { value: string, label: string }) {
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle')
  useEffect(() => {
    setStatus('idle')
  }, [value])
  useEffect(() => {
    if (status === 'idle') return
    const timer = setTimeout(() => setStatus('idle'), 2000)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="copy">
      <Button onClick={copy} disabled={!value} icon={status === 'done' ? <Check size={20} /> : <Copy size={20} />}>
        <span aria-live="polite">{status === 'done' ? '已复制' : label}</span>
      </Button>
      {status === 'error' && <ToolError>请选中文本手动复制</ToolError>}
    </div>
  )
}

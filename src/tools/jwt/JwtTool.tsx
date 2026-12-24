import { useMemo, useState } from 'react'
import { Link, SummaryList, Textarea } from '@kevinzonda/design'
import { Trash2 } from 'lucide-react'
import { CopyButton } from '../../components/CopyButton'
import { decodeJwt } from './jwt'
import './jwt.css'

export default function JwtTool() {
  const [input, setInput] = useState('')
  const { result, error } = useMemo(() => {
    try {
      return { result: input.trim() ? decodeJwt(input) : null }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [input])

  return (
    <section className="jwt" aria-label="JWT 解码">
      <div className="editors jwt-input">
        <Textarea label="JWT 令牌" labelSize="s" id="jwt-input" rows={3} spellCheck={false}
          autoCapitalize="off" autoComplete="off" autoCorrect="off"
          value={input} onChange={e => setInput(e.target.value)}
          placeholder="粘贴三段式 JWT，可包含 Bearer 前缀"
          error={error && <span role="alert">{error}</span>} />
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors pair">
        <div>
          <Textarea label="头部 Header" labelSize="s" spellCheck={false} rows={7}
            value={result?.header ?? ''} placeholder="头部信息" readOnly />
          <CopyButton label="复制头部" value={result?.header ?? ''} />
        </div>
        <div>
          <Textarea label="载荷 Payload" labelSize="s" spellCheck={false} rows={7}
            value={result?.payload ?? ''} placeholder="载荷信息" readOnly />
          <CopyButton label="复制载荷" value={result?.payload ?? ''} />
        </div>
      </div>
      {result && (
        <SummaryList className="claims" items={[
          ...result.times.map(({ key, label, date }) => ({
            key: <>{label} <code>{key}</code></>,
            value: <time dateTime={date.toISOString()}>{date.toLocaleString('zh-CN', { timeZoneName: 'short' })}</time>,
          })),
          { key: '签名 Signature', value: <code>{result.signature || '无签名'}</code> },
        ]} />
      )}
    </section>
  )
}

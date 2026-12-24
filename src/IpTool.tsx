import { useState } from 'react'
import { Link } from '@kevinzonda/design'
import { Trash2 } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { calculateSubnet } from './ipunits'
import './ipunits.css'

const examples = { IPv4: '192.168.1.42/24', IPv6: '2001:db8:abcd:12::1/64' }

export function IpTool() {
  const [input, setInput] = useState(examples.IPv4)
  let subnet
  let error
  try {
    if (input.trim()) subnet = calculateSubnet(input)
  } catch (e) {
    error = (e as Error).message
  }

  return (
    <section className="utility ip-tool" aria-label="IP 与子网计算">
      <div className="section-heading codec-heading">
        <div className="tool-bar">
          {Object.entries(examples).map(([name, address]) => (
            <Link key={name} onClick={() => setInput(address)}>{name} 示例</Link>
          ))}
        </div>
        <Link onClick={() => setInput('')}><Trash2 size={16} />清空</Link>
      </div>
      <label className="tool-field">
        IP 地址 / CIDR
        <input autoCapitalize="off" spellCheck={false} autoComplete="off" value={input}
          onChange={e => setInput(e.target.value)} placeholder="例如 192.168.1.42/24"
          aria-invalid={!!error} aria-describedby={error ? 'ip-error' : 'ip-hint'} />
      </label>
      <p className="ip-hint" id="ip-hint">IPv4 也支持点分掩码，例如 192.168.1.42/255.255.255.0。省略前缀时按单个地址计算。</p>
      {error && <p id="ip-error" className="warning" role="alert">{error}</p>}
      {subnet && <SubnetResult subnet={subnet} />}
    </section>
  )
}

function SubnetResult({ subnet }: { subnet: ReturnType<typeof calculateSubnet> }) {
  const { v4, prefix, total, usable, network, mask, first, last, usableFirst, usableLast } = subnet
  const rows = [
    ['子网掩码', mask],
    ['地址范围', first === last ? first : `${first} – ${last}`],
    ...(v4 && prefix < 31 ? [['广播地址', last], ['可用范围', `${usableFirst} – ${usableLast}`]] : []),
    ['地址总数', String(total)],
    ['可用地址数', String(usable)],
  ]
  const summary = [['网络前缀', network], ...rows].map(([label, value]) => label + '\t' + value).join('\n')

  return (
    <>
      <div className="tool-output ip-result">
        <div>
          <span>{v4 ? 'IPv4' : 'IPv6'} 网络前缀</span>
          <strong>{network}</strong>
        </div>
        <CopyButton label="复制结果" value={summary} />
      </div>
      <dl className="ip-details">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <p className="ip-hint">{!v4
        ? 'IPv6 没有广播地址。这里按整个前缀范围计数，未扣除特定用途的保留地址。'
        : prefix === 31 ? '/31 按点对点链路计算，两个地址都可用。'
        : prefix === 32 ? '/32 表示单个主机地址。'
        : '可用地址数已扣除网络地址和广播地址，未扣除其他保留地址。'}</p>
    </>
  )
}

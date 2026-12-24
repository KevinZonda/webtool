import ipaddr from 'ipaddr.js'

function parsePrefix(text: string, bits: number) {
  if (bits === 32 && ipaddr.IPv4.isValidFourPartDecimal(text)) {
    const prefix = ipaddr.IPv4.parse(text).prefixLengthFromSubnetMask()
    if (prefix === null) throw new Error('子网掩码的二进制位必须由连续的 1 和随后连续的 0 组成。')
    return prefix
  }
  if (!/^\d{1,3}$/.test(text) || Number(text) > bits) {
    throw new Error(`前缀长度必须是 0 至 ${bits} 的整数。`)
  }
  return Number(text)
}

export function calculateSubnet(input: string) {
  const parts = input.trim().split('/').map(s => s.trim())
  const [raw, suffix] = parts
  // ipaddr.js otherwise rewrites ::a.b.c.d to ::ffff:a.b.c.d.
  const ip = raw.startsWith('::') && ipaddr.IPv4.isValidFourPartDecimal(raw.slice(2))
    ? '::0:' + raw.slice(2) : raw
  const v4 = ipaddr.IPv4.isValidFourPartDecimal(ip)
  const validTail = !ip.includes('.') || ipaddr.IPv4.isValidFourPartDecimal(ip.slice(ip.lastIndexOf(':') + 1))
  if (parts.length > 2 || !validTail || (!v4 && (!ipaddr.IPv6.isValid(ip) || ip.includes('%')))) {
    throw new Error('请输入有效的 IPv4 或 IPv6 地址，可在斜杠后填写前缀长度。')
  }
  const bits = v4 ? 32 : 128
  const prefix = suffix === undefined ? bits : parsePrefix(suffix, bits)
  const address = ipaddr.parse(ip).toByteArray().reduce((n, byte) => (n << 8n) | BigInt(byte), 0n)
  const total = 1n << BigInt(bits - prefix)
  const mask = (1n << BigInt(bits)) - total
  const first = address & mask
  const last = first + total - 1n
  // IPv4 /31 point-to-point links can use both endpoints. IPv6 has no broadcast.
  const reserved = v4 && prefix < 31 ? 1n : 0n

  function format(value: bigint) {
    const bytes = Array.from({ length: bits / 8 }, (_, i) =>
      Number((value >> BigInt(bits - 8 * (i + 1))) & 255n))
    return ipaddr.fromByteArray(bytes).toString()
  }

  return {
    v4, prefix,
    network: `${format(first)}/${prefix}`,
    mask: format(mask),
    first: format(first),
    last: format(last),
    usableFirst: format(first + reserved),
    usableLast: format(last - reserved),
    total,
    usable: total - 2n * reserved,
  }
}

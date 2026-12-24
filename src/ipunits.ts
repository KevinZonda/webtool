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

type Unit = [symbol: string, name: string, factor: number, zero?: number]

export const units: Record<string, Unit[]> = {
  数据容量: [
    ['bit', '比特', 1 / 8], ['B', '字节', 1],
    ['kB', '千字节', 1e3], ['MB', '兆字节', 1e6], ['GB', '吉字节', 1e9],
    ['TB', '太字节', 1e12], ['PB', '拍字节', 1e15],
    ['KiB', '二进制千字节', 2 ** 10], ['MiB', '二进制兆字节', 2 ** 20],
    ['GiB', '二进制吉字节', 2 ** 30], ['TiB', '二进制太字节', 2 ** 40],
    ['PiB', '二进制拍字节', 2 ** 50],
  ],
  时间: [
    ['ns', '纳秒', 1e-9], ['μs', '微秒', 1e-6], ['ms', '毫秒', 0.001], ['s', '秒', 1],
    ['min', '分钟', 60], ['h', '小时', 3600], ['d', '天', 86400], ['wk', '周', 604800],
  ],
  长度: [
    ['mm', '毫米', 0.001], ['cm', '厘米', 0.01], ['m', '米', 1], ['km', '千米', 1000],
    ['in', '英寸', 0.0254], ['ft', '英尺', 0.3048], ['yd', '码', 0.9144],
    ['mi', '英里', 1609.344], ['nmi', '海里', 1852],
  ],
  温度: [
    ['°C', '摄氏度', 1], ['°F', '华氏度', 5 / 9, 32], ['K', '开尔文', 1, 273.15],
  ],
  质量: [
    ['mg', '毫克', 1e-6], ['g', '克', 0.001], ['kg', '千克', 1], ['t', '吨', 1000],
    ['斤', '市斤', 0.5], ['lb', '磅', 0.45359237], ['oz', '盎司', 0.028349523125],
  ],
  速度: [
    ['m/s', '米每秒', 1], ['km/h', '千米每小时', 1 / 3.6],
    ['mph', '英里每小时', 0.44704], ['kn', '节', 1852 / 3600],
  ],
  面积: [
    ['cm²', '平方厘米', 0.0001], ['m²', '平方米', 1], ['km²', '平方千米', 1e6],
    ['ha', '公顷', 1e4], ['亩', '市亩', 2000 / 3], ['ft²', '平方英尺', 0.09290304],
    ['ac', '英亩', 4046.8564224],
  ],
  体积: [
    ['mL', '毫升', 0.001], ['L', '升', 1], ['cm³', '立方厘米', 0.001], ['m³', '立方米', 1000],
    ['US gal', '美制加仑', 3.785411784], ['US fl oz', '美制液量盎司', 0.0295735295625],
  ],
}

export function parseQuantity(raw: string) {
  const value = Number(raw)
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()) || !Number.isFinite(value)) {
    throw new Error('请输入有效的十进制数值。')
  }
  return value
}

export function convertUnit(value: number, from: Unit, to: Unit) {
  if (from === to) return String(value)
  const result = (value - (from[3] ?? 0)) * (from[2] / to[2]) + (to[3] ?? 0)
  if (!Number.isFinite(result)) return '超出范围'
  if (Number.isSafeInteger(result)) return String(result)
  // Omit floating-point noise near a temperature scale’s zero point.
  if (to[3] && Math.abs(result) < Math.abs(to[3]) * Number.EPSILON * 2) return '0'
  return String(Number(result.toPrecision(15)))
}

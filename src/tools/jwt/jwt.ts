import { decode } from '../../utils/base64.ts'
import { formatJson } from '../../utils/json.ts'

function readPart(segment: string, label: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error(`${label} 段的 Base64URL 格式有误。`)
  let text: string
  try {
    text = decode(segment)
  } catch {
    throw new Error(`${label} 段无法解码为 UTF-8 文本。`)
  }
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(`${label} 段的 JSON 格式有误。`)
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${label} 段应为 JSON 对象。`)
  }
  return { formatted: formatJson(text), data: data as Record<string, unknown> }
}

export function decodeJwt(input: string) {
  const parts = input.trim().replace(/^Bearer\s+/i, '').split('.')
  if (parts.length === 5) throw new Error('暂不支持五段式加密令牌（JWE）。')
  const [header, payload, signature] = parts
  if (parts.length !== 3 || !header || !payload) {
    throw new Error('请输入由英文句点分隔的三段式 JWT。')
  }
  if (!/^[A-Za-z0-9_-]*$/.test(signature)) throw new Error('签名段包含无效字符。')

  const head = readPart(header, 'Header')
  const body = readPart(payload, 'Payload')
  const times = []
  for (const [key, label] of Object.entries({ iat: '签发时间', nbf: '生效时间', exp: '过期时间' })) {
    const seconds = body.data[key]
    if (typeof seconds !== 'number') continue
    const date = new Date(seconds * 1000)
    if (Number.isFinite(date.getTime())) times.push({ key, label, date })
  }
  return { header: head.formatted, payload: body.formatted, signature, times }
}

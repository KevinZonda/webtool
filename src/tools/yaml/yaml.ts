import { parseDocument, stringify } from 'yaml'
import { formatJson } from '../../utils/json.ts'

// Convert collections explicitly so that keys cannot silently collide and
// integer tokens do not have to pass through JavaScript's Number type.
function toJson(value: unknown, parents = new Set<object>()): string {
  if (typeof value === 'bigint') return String(value)
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new Error('JSON 不支持无穷大或 NaN。')
  }
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (parents.has(value)) throw new Error('JSON 不支持循环引用。')
  parents.add(value)
  let result: string
  if (Array.isArray(value)) {
    result = '[' + value.map(item => toJson(item, parents)).join(',') + ']'
  } else if (value instanceof Map) {
    result = '{' + Array.from(value, ([key, item]) => {
      if (typeof key !== 'string') throw new Error('请为非字符串键加上引号后再转换。')
      return JSON.stringify(key) + ':' + toJson(item, parents)
    }).join(',') + '}'
  } else {
    throw new Error('请使用 JSON 兼容的数据类型。')
  }
  parents.delete(value)
  return result
}

export function convertMarkup(input: string, from: 'JSON' | 'YAML') {
  if (!input.trim()) return ''
  if (from === 'JSON') {
    // Validate strictly before using YAML's lossless integer parser.
    try {
      JSON.parse(input, (_, value) => {
        if (typeof value === 'number' && !Number.isFinite(value)) throw new RangeError()
        return value
      })
    } catch (e) {
      if (e instanceof RangeError) throw new Error('数字或嵌套层级超出处理范围。')
      throw new Error('JSON 格式有误，请检查引号、逗号和括号。')
    }
  }
  const doc = parseDocument(input, { intAsBigInt: true, resolveKnownTags: false })
  const issue = doc.errors[0] ?? doc.warnings[0]
  if (issue) {
    const pos = issue.linePos?.[0]
    const location = pos ? `第 ${pos.line} 行，第 ${pos.col} 列` : ''
    const reason = issue.code === 'DUPLICATE_KEY' ? '存在重复的键。' :
      issue.code === 'MULTIPLE_DOCS' ? '一次只能转换一个 YAML 文档。' :
      issue.code === 'TAG_RESOLVE_FAILED' ? '不支持该 YAML 标签。' : '格式有误。'
    throw new Error(`${from} ${location}${reason}`)
  }
  let data: unknown
  try {
    data = doc.toJS({ mapAsMap: true, maxAliasCount: 100 })
  } catch {
    throw new Error('请检查 YAML 别名是否有效或引用次数过多。')
  }
  return from === 'JSON'
    ? stringify(data, { lineWidth: 0 })
    : formatJson(toJson(data))
}

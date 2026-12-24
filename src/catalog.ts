import { lazy } from 'react'
import { ArrowLeftRight, Braces, FileText, Image, LayoutGrid, WandSparkles } from 'lucide-react'

export const categories = {
  all: { name: '工具大全', short: '全部', icon: LayoutGrid },
  generate: { name: '生成器', short: '生成', icon: WandSparkles },
  convert: { name: '编码与转换', short: '转换', icon: ArrowLeftRight },
  develop: { name: '开发工具', short: '开发', icon: Braces },
  writing: { name: '文本工具', short: '文本', icon: FileText },
  media: { name: '图像与颜色', short: '图像', icon: Image },
}

export type Category = keyof typeof categories
interface Tool {
  id: string
  name: string
  description: string
  category: Exclude<Category, 'all'>
  keywords?: string
  component: React.ComponentType
  keepMounted?: boolean
}

export const tools: Tool[] = [
  {
    id: 'password', name: '密码生成器', category: 'generate', keepMounted: true,
    description: '按长度和字符类型生成随机密码。',
    component: lazy(() => import('./tools/password/PasswordTool')),
  },
  {
    id: 'base64', name: 'Base64 编解码', category: 'convert', keepMounted: true,
    description: 'UTF-8 文本与 Base64 实时互转。',
    component: lazy(() => import('./tools/base64/Base64Tool')),
  },
  {
    id: 'jwt', name: 'JWT 解码', category: 'develop', keywords: 'token 令牌',
    description: '仅解码 JWT 头部与载荷，不验证签名。',
    component: lazy(() => import('./tools/jwt/JwtTool')),
  },
  {
    id: 'json', name: 'JSON Prettier', category: 'develop', keepMounted: true,
    description: '格式化或压缩 JSON，保留数字精度。',
    component: lazy(() => import('./tools/json/JsonTool')),
  },
  {
    id: 'uuid', name: 'UUID 生成器', category: 'generate', keepMounted: true,
    description: '生成 UUID v4、v7 和随机 ID。', keywords: 'guid nanoid 批量',
    component: lazy(() => import('./tools/uuid/UuidTool')),
  },
  {
    id: 'time', name: '时间戳转换', category: 'convert', keywords: 'timestamp epoch ISO 8601 日期 毫秒',
    description: '转换 Unix 时间戳、日期和时区。',
    component: lazy(() => import('./tools/time/TimeTool')),
  },
  {
    id: 'url', name: 'URL 编解码', category: 'convert', keywords: 'uri query percent',
    description: '编码、解码网址，解析查询参数。',
    component: lazy(() => import('./tools/url/UrlTool')),
  },
  {
    id: 'hash', name: 'Hash 计算', category: 'develop', keywords: '哈希 散列 校验值 sha1 sha256 sha512 sha-1 sha-256 sha-512',
    description: '计算文本或文件的 MD5 和 SHA 摘要。',
    component: lazy(() => import('./tools/hash/HashTool')),
  },
  {
    id: 'regex', name: '正则表达式', category: 'develop', keywords: 'regexp',
    description: '高亮匹配结果，查看捕获组和替换效果。',
    component: lazy(() => import('./tools/regex/RegexTool')),
  },
  {
    id: 'diff', name: '文本 Diff', category: 'writing', keywords: '比较 差异 对照',
    description: '并排对比两段文本，标记行和字符的变化。',
    component: lazy(() => import('./tools/diff/DiffTool')),
  },
  {
    id: 'qr', name: '二维码', category: 'generate', keywords: 'qrcode 扫码',
    description: '生成或识别二维码，下载 PNG 或 SVG。',
    component: lazy(() => import('./tools/qr/QrTool')),
  },
  {
    id: 'radix', name: '进制转换', category: 'convert', keywords: 'binary octal decimal hex base',
    description: '二、八、十、十六进制整数互转。',
    component: lazy(() => import('./tools/radix/RadixTool')),
  },
  {
    id: 'yaml', name: 'JSON ↔ YAML', category: 'convert', keywords: 'yml',
    description: '校验并转换 JSON 和 YAML 数据。',
    component: lazy(() => import('./tools/yaml/YamlTool')),
  },
  {
    id: 'cron', name: 'Cron 表达式', category: 'develop', keywords: '定时任务 crontab',
    description: '生成定时规则，预览未来执行时间。',
    component: lazy(() => import('./tools/cron/CronTool')),
  },
  {
    id: 'ip', name: 'IP / CIDR 计算', category: 'develop', keywords: '网络 掩码',
    description: '计算 IPv4、IPv6 子网范围和地址数。',
    component: lazy(() => import('./tools/ip/IpTool')),
  },
  {
    id: 'unicode', name: 'Unicode 转换', category: 'convert', keywords: '编码 解码 码点',
    description: '转换文本、Unicode 转义和 UTF-8 Hex。',
    component: lazy(() => import('./tools/unicode/UnicodeTool')),
  },
  {
    id: 'color', name: '颜色转换', category: 'media', keywords: '取色 色值 调色',
    description: '在 HEX、RGB、HSL 和 HSV 之间转换。',
    component: lazy(() => import('./tools/color/ColorTool')),
  },
  {
    id: 'text', name: '文本处理', category: 'writing', keywords: '字数统计',
    description: '去重、排序、转换大小写并统计字符数。',
    component: lazy(() => import('./tools/text/TextTool')),
  },
  {
    id: 'markdown', name: 'Markdown', category: 'writing', keywords: 'md 编辑器',
    description: '实时预览 Markdown 和 LaTeX 公式，导出 HTML。',
    component: lazy(() => import('./tools/markdown/MarkdownTool')),
  },
  {
    id: 'latex', name: 'LaTeX 公式', category: 'writing', keywords: 'katex mathjax tex 数学 图片',
    description: '实时预览公式，导出 SVG 或 PNG 图片。',
    component: lazy(() => import('./tools/latex/LatexTool')),
  },
  {
    id: 'image', name: '图片处理', category: 'media', keywords: 'png jpeg jpg webp 图像',
    description: '压缩、缩放、转换格式和 Base64 编解码。',
    component: lazy(() => import('./tools/image/ImageTool')),
  },
  {
    id: 'unit', name: '单位换算', category: 'convert', keywords: '大小 容量 字节 温度 长度 时间',
    description: '换算容量、长度、时间、温度等单位。',
    component: lazy(() => import('./tools/unit/UnitTool')),
  },
]

export function resolvePage(hash: string, retained: readonly string[] = []) {
  const id = hash.slice(1)
  const tool = tools.find(item => item.id === id)
  const category = tool?.category ?? (Object.hasOwn(categories, id) ? id as Category : 'all')
  // Keep opted-in tools mounted only after their first visit.
  if (tool?.keepMounted && !retained.includes(id)) retained = [...retained, id]
  return { tool, category, retained }
}

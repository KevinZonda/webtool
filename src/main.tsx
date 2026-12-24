import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { H1, Link, Paragraph, SearchInput } from '@kevinzonda/design'
import { ArrowRight, ArrowUpRight, Braces, CodeXml, Fingerprint, Hash, KeyRound, ShieldCheck } from 'lucide-react'
import { PasswordTool } from './PasswordTool'
import { Base64Tool } from './Base64Tool'
import { JwtTool } from './JwtTool'
import { JsonTool } from './JsonTool'
import { UuidTool } from './UuidTool'
import '@kevinzonda/design/style.css'
import './style.css'

const tools = {
  password: { name: '密码生成器', short: '密码', icon: KeyRound, description: '自定义长度和字符类型，生成安全的随机密码。' },
  base64: { name: 'Base64 编解码', short: 'Base64', icon: CodeXml, description: '在 UTF-8 文本和 Base64 字符串之间实时转换。' },
  jwt: { name: 'JWT 解码', short: 'JWT', icon: Fingerprint, description: '仅解码 JWT 头部与载荷，不验证签名。' },
  json: { name: 'JSON Prettier', short: 'JSON', icon: Braces, description: '格式化或压缩 JSON，保留数字精度。' },
  uuid: { name: 'UUID 生成器', short: 'UUID', icon: Hash, description: '单个或批量生成 UUID v4、v7 和随机 ID。' },
}

function currentTool(): keyof typeof tools | null {
  const id = location.hash.slice(1)
  return Object.hasOwn(tools, id) ? id as keyof typeof tools : null
}

function Directory() {
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLowerCase()
  const matches = Object.entries(tools).filter(([id, { name, description }]) =>
    [id, name, description].some(text => text.toLowerCase().includes(keyword)),
  )

  return (
    <>
      <div className="directory-heading">
        <div>
          <H1>工具大全</H1>
          <p className="privacy-note"><ShieldCheck size={19} />所有数据仅在浏览器本地处理</p>
        </div>
        <SearchInput label="搜索工具" visuallyHiddenLabel placeholder="搜索工具"
          autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && matches.length === 1) {
              location.hash = matches[0][0]
            }
          }} />
      </div>
      <ul className="directory">
        {matches.map(([id, { name, description }]) => (
          <li key={id}>
            <a href={'#' + id}>
              <img src={'./' + id + '.svg'} alt="" width="110" height="60" />
              <strong>{name}</strong>
              <span>{description}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p role="status">没有找到匹配的工具。<Link onClick={() => setQuery('')}>显示全部工具</Link></p>
      )}
    </>
  )
}

function App() {
  const [active, setActive] = useState(currentTool)
  const tool = active && tools[active]
  useEffect(() => {
    const navigate = () => {
      setActive(currentTool())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return (
    <>
      <title>{(tool?.name ?? '工具大全') + ' · WebTool'}</title>
      <header>
        <div className="container top">
          <a className="brand" href="./" aria-current={tool ? undefined : 'page'}><img width="40" height="40" src="./icon.svg" alt="" />WebTool</a>
          <nav aria-label="工具">
            {Object.entries(tools).map(([id, { name, short, icon: Icon }]) =>
              <a key={id} aria-label={name} href={'#' + id} aria-current={active === id ? 'page' : undefined}>
                <Icon size={19} /><span>{name}</span><span className="short">{short}</span>
              </a>
            )}
          </nav>
        </div>
      </header>
      <main className="container">
        {tool ? (
          <div className="intro">
            <div>
              <H1>{tool.name}</H1>
              <Paragraph>{tool.description}</Paragraph>
            </div>
            <div className="art" aria-hidden="true"><img src={'./' + active + '.svg'} alt="" /></div>
          </div>
        ) : <Directory />}
        <div hidden={active !== 'password'}><PasswordTool /></div>
        <div hidden={active !== 'base64'}><Base64Tool /></div>
        {active === 'jwt' && <JwtTool />}
        <div hidden={active !== 'json'}><JsonTool /></div>
        <div hidden={active !== 'uuid'}><UuidTool /></div>
      </main>
      <footer>
        <div className="container">
          <span>Copyright &copy; KevinZonda {new Date().getFullYear()}.</span>
          <Link href="https://github.com/KevinZonda/webtool" noVisitedState anchorProps={{ target: '_blank', rel: 'noreferrer' }}>
            GitHub <ArrowUpRight size={15} />
          </Link>
        </div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

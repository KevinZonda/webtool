import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { H1, Link, Paragraph } from '@kevinzonda/design'
import { ArrowUpRight, CodeXml, KeyRound, ShieldCheck } from 'lucide-react'
import { PasswordTool } from './PasswordTool'
import { Base64Tool } from './Base64Tool'
import '@kevinzonda/design/style.css'
import './style.css'

const tools = {
  password: { name: '密码生成器', icon: KeyRound, description: '自定义长度和字符类型，生成安全的随机密码。' },
  base64: { name: 'Base64 编解码', icon: CodeXml, description: '在 UTF-8 文本和 Base64 字符串之间实时转换。' },
}

function currentTool(): keyof typeof tools {
  return location.hash === '#base64' ? 'base64' : 'password'
}

function App() {
  const [active, setActive] = useState(currentTool)
  const tool = tools[active]
  useEffect(() => {
    const navigate = () => setActive(currentTool())
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return (
    <>
      <title>{tool.name + ' · WebTool'}</title>
      <header>
        <div className="container top">
          <a className="brand" href="#password"><img width="40" height="40" src="./icon.svg" alt="" />WebTool</a>
          <nav aria-label="工具">
            {Object.entries(tools).map(([id, { name, icon: Icon }]) =>
              <a key={id} href={'#' + id} aria-current={active === id ? 'page' : undefined}>
                <Icon size={19} />{name}
              </a>
            )}
          </nav>
          <a className="github" href="https://github.com/KevinZonda/webtool" target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={17} />
          </a>
        </div>
      </header>
      <main className="container">
        <div className="intro">
          <div>
            <H1>{tool.name}</H1>
            <Paragraph>{tool.description}</Paragraph>
          </div>
          <div className="art" aria-hidden="true"><img src={'./' + active + '.svg'} alt="" /></div>
        </div>
        <div hidden={active !== 'password'}><PasswordTool /></div>
        <div hidden={active !== 'base64'}><Base64Tool /></div>
      </main>
      <footer>
        <div className="container">
          <span><ShieldCheck size={19} />所有数据仅在浏览器本地处理</span>
          <Link href="https://design.kevinzonda.com/" noVisitedState anchorProps={{ target: '_blank', rel: 'noreferrer' }}>
            KevinZonda Design <ArrowUpRight size={15} />
          </Link>
        </div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

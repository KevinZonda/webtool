import { StrictMode, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Empty, H1, Link, Loading, Paragraph, SearchInput } from '@kevinzonda/design'
import { ArrowRight, ArrowUpRight, SearchX, ShieldCheck } from 'lucide-react'
import { categories, resolvePage, tools, type Category } from './catalog'
import '@kevinzonda/design/style.css'
import './styles/style.css'
import './styles/utility.css'

function Directory({ category }: { category: Category }) {
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLowerCase()
  const items = tools.filter(item => category === 'all' || item.category === category)
  const matches = items.filter(({ id, name, description, keywords = '' }) =>
    [id, name, description, keywords].some(text => text.toLowerCase().includes(keyword)),
  )
  const exact = matches.find(item => item.id === keyword || item.name.toLowerCase() === keyword)

  return (
    <>
      <div className="directory-heading">
        <div>
          <H1>{categories[category].name}</H1>
          <p className="privacy-note"><ShieldCheck size={19} />所有数据仅在浏览器本地处理</p>
        </div>
        <SearchInput label="搜索工具" visuallyHiddenLabel placeholder={`搜索 ${items.length} 个工具`}
          autoComplete="off" value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && (exact || matches.length === 1)) {
              location.hash = (exact ?? matches[0]).id
            }
          }} />
      </div>
      <ul className="directory">
        {matches.map(({ id, name, description }) => (
          <li key={id}>
            <a href={'#' + id}>
              <img src={'./' + id + '.svg'} alt="" width="96" height="54" />
              <strong>{name}</strong>
              <span>{description}</span>
              <ArrowRight aria-hidden="true" size={20} />
            </a>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <Empty role="status" title="没有找到匹配的工具" illustration={<SearchX size={36} />}
          actions={<Link onClick={() => setQuery('')}>清空搜索</Link>} />
      )}
    </>
  )
}

function App() {
  const [{ tool, category, retained }, setPage] = useState(() => resolvePage(location.hash))
  useEffect(() => {
    const navigate = () => {
      const hash = location.hash
      setPage(previous => resolvePage(hash, previous.retained))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  return (
    <>
      <title>{(tool?.name ?? categories[category].name) + ' · WebTool'}</title>
      <header>
        <div className="container top">
          <a className="brand" href="./"><img width="40" height="40" src="./icon.svg" alt="" />WebTool</a>
          <nav aria-label="工具分类">
            {Object.entries(categories).map(([id, { name, short, icon: Icon }]) =>
              <a key={id} aria-label={name} href={id === 'all' ? './' : '#' + id}
                aria-current={category === id ? (tool ? 'location' : 'page') : undefined}>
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
            <div className="art" aria-hidden="true"><img src={'./' + tool.id + '.svg'} alt="" /></div>
          </div>
        ) : <Directory category={category} key={category} />}
        {tools.filter(item => item === tool || retained.includes(item.id)).map(({ id, component: Tool }) => (
          <div key={id} hidden={tool?.id !== id}>
            <Suspense fallback={<Loading label="正在加载工具…" delay={150} />}>
              <Tool />
            </Suspense>
          </div>
        ))}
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

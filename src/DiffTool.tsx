import { useMemo, useState } from 'react'
import { H2, Link, Textarea } from '@kevinzonda/design'
import { ArrowLeftRight, Trash2 } from 'lucide-react'
import { compareCharacters, compareLines, type DiffRow } from './text'
import './text.css'

function Row({ row, inline }: { row: DiffRow, inline: boolean }) {
  const { left, right, changed } = row
  const parts = useMemo(() =>
    inline && changed && left && right ? compareCharacters(left.text, right.text) : null,
  [inline, changed, left, right])

  return (
    <tr>
      <td className={changed && left ? 'wt-minus' : ''}>
        {left && <>
          <span>{left.number} {changed ? '−' : ' '}</span>
          <code>{parts ? parts.map((part, i) =>
            part.added ? null : part.removed ? <del key={i}>{part.value.join('')}</del> : part.value.join('')
          ) : left.text}</code>
        </>}
      </td>
      <td className={changed && right ? 'wt-plus' : ''}>
        {right && <>
          <span>{right.number} {changed ? '+' : ' '}</span>
          <code>{parts ? parts.map((part, i) =>
            part.removed ? null : part.added ? <ins key={i}>{part.value.join('')}</ins> : part.value.join('')
          ) : right.text}</code>
        </>}
      </td>
    </tr>
  )
}

export function DiffTool() {
  const [original, setOriginal] = useState('')
  const [revised, setRevised] = useState('')
  const [inline, setInline] = useState(true)
  const [changesOnly, setChangesOnly] = useState(false)
  const { diff, error } = useMemo(() => {
    if (original === revised) return {}
    try {
      return { diff: compareLines(original, revised) }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [original, revised])

  return (
    <section className="utility wt-diff" aria-label="文本对比">
      <div className="section-heading codec-heading">
        <div className="mode json-mode" role="group" aria-label="高亮方式">
          <button aria-pressed={inline} onClick={() => setInline(true)}>逐字符</button>
          <button aria-pressed={!inline} onClick={() => setInline(false)}>整行</button>
        </div>
        <Link onClick={() => { setOriginal(''); setRevised('') }}><Trash2 size={16} />清空</Link>
      </div>
      <div className="editors">
        <Textarea label="原始文本" labelSize="s" rows={6} spellCheck={false}
          autoCapitalize="off" autoComplete="off" value={original} onChange={e => setOriginal(e.target.value)}
          placeholder="输入或粘贴原始文本" />
        <button className="swap" aria-label="交换两段文本" title="交换两段文本" onClick={() => {
          setOriginal(revised)
          setRevised(original)
        }}><ArrowLeftRight size={22} /></button>
        <Textarea label="新文本" labelSize="s" rows={6} spellCheck={false}
          autoCapitalize="off" autoComplete="off" value={revised} onChange={e => setRevised(e.target.value)}
          placeholder="输入或粘贴修改后的文本" />
      </div>
      <div className="section-heading">
        <H2 variant="m">对比结果</H2>
        <label className="wt-diff-filter">
          <input type="checkbox" checked={changesOnly} onChange={e => setChangesOnly(e.target.checked)} />
          仅看差异
        </label>
      </div>
      {error ? <p role="alert" className="warning">{error}</p> : diff ? (
        <>
          <p role="status" className="wt-diff-counts">
            <span className="wt-minus">− 删除 {diff.removed} 行</span>
            <span className="wt-plus">+ 新增 {diff.added} 行</span>
          </p>
          <table aria-label="逐行对比">
            <thead><tr><th scope="col">原始文本</th><th scope="col">新文本</th></tr></thead>
            <tbody>
              {diff.rows.map((row, i) => (!changesOnly || row.changed) && <Row key={i} row={row} inline={inline} />)}
            </tbody>
          </table>
        </>
      ) : <p role="status">{original ? '两段文本完全相同。' : '输入文本后，差异将在这里显示。'}</p>}
    </section>
  )
}

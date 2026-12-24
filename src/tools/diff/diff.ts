import { diffArrays } from 'diff'
import { lines, segmenter } from '../../utils/text.ts'

function graphemes(value: string) {
  return segmenter ? Array.from(segmenter.segment(value), part => part.segment) : Array.from(value)
}

interface Line {
  number: number
  text: string
}

export interface DiffRow {
  left?: Line
  right?: Line
  changed: boolean
}

export function compareLines(original: string, revised: string) {
  if (original.length + revised.length > 500000) throw new Error('文本过长，请分段对比。')
  const left = lines(original)
  const right = lines(revised)
  if (left.length + right.length > 10000) throw new Error('行数过多，请分段对比。')

  const changes = diffArrays(left, right, { timeout: 200 })
  if (!changes) throw new Error('差异过多，请分段对比。')

  const rows: DiffRow[] = []
  let added = 0
  let removed = 0
  let i = 0
  let j = 0
  for (let k = 0; k < changes.length; k++) {
    const change = changes[k]
    if (!change.added && !change.removed) {
      for (const text of change.value) {
        rows.push({ left: { number: ++i, text }, right: { number: ++j, text }, changed: false })
      }
      continue
    }

    // Pair adjacent deletion and insertion blocks, leaving empty cells on the shorter side.
    const deleted = change.removed ? change.value : []
    let inserted = change.added ? change.value : []
    if (change.removed && changes[k + 1]?.added) {
      k++
      inserted = changes[k].value
    }
    removed += deleted.length
    added += inserted.length
    for (let n = 0; n < Math.max(deleted.length, inserted.length); n++) {
      rows.push({
        left: n < deleted.length ? { number: ++i, text: deleted[n] } : undefined,
        right: n < inserted.length ? { number: ++j, text: inserted[n] } : undefined,
        changed: true,
      })
    }
  }
  return { rows, added, removed }
}

export function compareCharacters(left: string, right: string) {
  // Limit work for long, unrelated lines. The caller still shows their full line highlight.
  if (left.length + right.length > 20000) return
  return diffArrays(graphemes(left), graphemes(right), { maxEditLength: 256 })
}

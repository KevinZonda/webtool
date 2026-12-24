import test from 'node:test'
import assert from 'node:assert/strict'
import { compareCharacters, compareLines } from '../src/tools/diff/diff.ts'
import { textOperations, textStats } from '../src/tools/text/text.ts'

const run = (label, s) => textOperations.find(item => item.label === label).run(s)

test('text transformations preserve meaningful whitespace and terminating line breaks', () => {
  assert.equal(run('按行去重', 'a\r\nb\r\na\r\n a\r\n'), 'a\nb\n a\n')
  assert.equal(run('按行升序', 'x10\nx2\n'), 'x2\nx10\n')
  assert.equal(run('按行降序', 'x2\nx10'), 'x10\nx2')
  assert.equal(run('去除行首尾空白', '\t中文  x  \n  b'), '中文  x\nb')
  assert.equal(run('去除空行', 'a\n\t \nb\n'), 'a\nb\n')
  assert.equal(run('去除空行', '\n\t \n'), '')
  assert.equal(run('转为大写', 'aBc测试'), 'ABC测试')
  assert.equal(run('转为小写', 'aBc测试'), 'abc测试')
  for (const operation of textOperations) assert.equal(operation.run(''), '')
})

test('text statistics count grapheme clusters, editor lines and UTF-8 bytes', () => {
  const input = '你e\u0301👨‍👩‍👧\n'
  assert.deepEqual(textStats(input), { characters: 4, lines: 2, bytes: Buffer.byteLength(input) })
  assert.deepEqual(textStats(''), { characters: 0, lines: 0, bytes: 0 })
})

test('diff aligns multiline edits and leaves missing cells empty', () => {
  const { rows, added, removed } = compareLines('相同\n原文\n结尾', '相同\n修改\n新增\n结尾')
  assert.equal(added, 2)
  assert.equal(removed, 1)
  assert.deepEqual(rows.map(row => [row.left?.number, row.right?.number, row.changed]), [
    [1,1,false], [2,2,true], [undefined,3,true], [3,4,false],
  ])
  assert.equal(compareLines('a\n', 'a').removed, 1)
  assert.equal(compareLines('', 'a').added, 1)
  assert.equal(compareLines('a', '').removed, 1)
  assert.deepEqual(compareLines('', '').rows, [])
  assert.throws(() => compareLines('\n'.repeat(10000), 'x'), /分段/)
})

test('diff highlights complete emoji sequences without changing shared text', () => {
  const changes = compareCharacters('测试👩‍💻!', '测试👩‍🎤!')
  assert.deepEqual(changes.find(part => part.removed).value, ['👩‍💻'])
  assert.deepEqual(changes.find(part => part.added).value, ['👩‍🎤'])
  assert.equal(changes[0].value.join(''), '测试')
})

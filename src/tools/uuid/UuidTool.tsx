import { useState } from 'react'
import { Checkboxes, H2, Link, Textarea } from '@kevinzonda/design'
import { RefreshCw, RotateCcw } from 'lucide-react'
import { ModeSwitch } from '../../components/ToolControls'
import { CopyButton } from '../../components/CopyButton'
import { NumberControl } from '../../components/NumberControl'
import { defaults, formatUuid, generateIds, maxCount, maxLength, minLength, modes, type IdSettings } from './uuid'
import '../../styles/generator.css'
import './uuid.css'

export default function UuidTool() {
  const [settings, setSettings] = useState(defaults)
  const [ids, setIds] = useState(() => generateIds(defaults))
  const [options, setOptions] = useState<string[]>([])
  const { mode, count, length } = settings
  const random = mode === 'random'
  const output = random ? ids : ids.map(id => formatUuid(id, options))

  function generate(patch: Partial<IdSettings> = {}) {
    const next = { ...settings, ...patch }
    setSettings(next)
    setIds(generateIds(next))
  }

  return (
    <>
      <section className="result id-result" aria-label="生成结果">
        <div className="id-data">
          {count === 1
            ? <code className="single-id">{output[0]}</code>
            : <Textarea key={ids[0]} label="ID 列表" classNames={{ label: 'govuk-visually-hidden', textarea: 'id-list' }} readOnly
                spellCheck={false} value={output.join('\n')} rows={3} />}
          <div className="metadata">
            <strong>{modes[mode].label}</strong>
            <span>{modes[mode].hint}</span>
            <span>{count} 个</span>
          </div>
        </div>
        <div className="actions">
          <button aria-label="重新生成 ID" title="重新生成 ID" onClick={() => generate()}><RefreshCw size={22} /></button>
          <CopyButton label={count === 1 ? '复制 ID' : '复制全部'} value={output.join('\n')} />
        </div>
      </section>

      <div className="section-heading">
        <H2 variant="m">生成设置</H2>
        <Link onClick={() => { setOptions([]); generate(defaults) }}><RotateCcw size={16} />恢复默认</Link>
      </div>
      <div className="setting id-type">
        <span>生成类型</span>
        <ModeSwitch label="生成类型" value={mode}
          options={(Object.keys(modes) as IdSettings['mode'][]).map(key => [key, modes[key].label])}
          onChange={key => { if (mode !== key) generate({ mode: key }) }} />
      </div>
      <NumberControl id="id-count" label="生成数量" unit="数量" min={1} max={maxCount}
        value={count} onChange={count => generate({ count })} />
      {random ? (
        <NumberControl id="id-length" label="ID 长度" unit="长度" min={minLength} max={maxLength}
          value={length} onChange={length => generate({ length })} />
      ) : (
        <div className="setting id-format">
          <Checkboxes name="uuid-format" small legend="输出格式" value={options} onChange={setOptions}
            options={[{ value: 'upper', label: '大写字母' }, { value: 'compact', label: '去掉连字符' }]} />
        </div>
      )}
    </>
  )
}

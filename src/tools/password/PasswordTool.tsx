import { useState } from 'react'
import { Checkboxes, H2, Link, Progress } from '@kevinzonda/design'
import { Eye, EyeOff, RefreshCw, RotateCcw } from 'lucide-react'
import { ToolError } from '../../components/ToolError'
import { NumberControl } from '../../components/NumberControl'
import { CopyButton } from '../../components/CopyButton'
import { defaults, generate, groups, maxLength, minLength, similar, type Settings } from './password'
import '../../styles/generator.css'
import './password.css'

const options = groups.map(({ value, name, example }) => ({
  value, label: <>{name} <code>{example}</code></>,
}))

export default function PasswordTool() {
  const [settings, setSettings] = useState(defaults)
  const [password, setPassword] = useState(() => generate(defaults))
  const [hidden, setHidden] = useState(false)
  const [warning, setWarning] = useState(false)

  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch }
    setWarning(!next.types.length)
    if (!next.types.length) return
    setSettings(next)
    setPassword(generate(next))
  }

  const visibilityLabel = hidden ? '显示密码' : '隐藏密码'
  return (
    <>
      <section className="result" aria-label="生成的密码">
        <div className="password-data">
          <div className="password" dir="ltr">
            {hidden ? '•'.repeat(settings.length) : [...password.value].map((c, index) => (
              <span key={index} className={/[0-9]/.test(c) ? 'digit' : /[a-zA-Z]/.test(c) ? undefined : 'symbol'}>{c}</span>
            ))}
          </div>
          <div className="metadata">
            <div className={'strength level-' + password.level}>
              <Progress className="meter" aria-hidden="true" type="steps" stepsCount={4}
                percent={password.level * 25} showInfo={false} color="currentColor" trailColor="#cfdfd7" />
              <span className="govuk-visually-hidden">密码强度</span>
              {['弱', '中等', '强', '很强'][password.level - 1]}
            </div>
            <span>{settings.length} 位字符</span>
          </div>
        </div>
        <div className="actions">
          <button aria-label={visibilityLabel} title={visibilityLabel} onClick={() => setHidden(!hidden)}>
            {hidden ? <EyeOff /> : <Eye />}
          </button>
          <button aria-label="重新生成密码" title="重新生成密码" onClick={() => update({})}><RefreshCw size={22} /></button>
          <CopyButton label="复制密码" value={password.value} />
        </div>
      </section>

      <div className="section-heading">
        <H2 variant="m">生成设置</H2>
        <Link onClick={() => { update(defaults); setHidden(false) }}><RotateCcw size={16} />恢复默认</Link>
      </div>
      <NumberControl id="length" label="密码长度" unit="长度" min={minLength} max={maxLength}
        value={settings.length} onChange={length => update({ length })} />
      <div className="setting">
        <Checkboxes name="characters" small legend="字符类型" options={options}
          value={settings.types} onChange={types => update({ types })} />
        {warning && <ToolError>请至少保留一种字符类型。</ToolError>}
      </div>
      <div className="setting">
        <Checkboxes name="exclude" small legend="附加选项"
          options={[{ value: 'similar', label: <>排除易混淆字符 <code>{[...similar].join(' ')}</code></> }]}
          value={settings.excludeSimilar ? ['similar'] : []} onChange={values => update({ excludeSimilar: !!values.length })} />
      </div>
    </>
  )
}

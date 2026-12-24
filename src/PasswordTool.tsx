import { useState } from 'react'
import { Checkboxes, H2, Link, Slider } from '@kevinzonda/design'
import { Eye, EyeOff, Minus, Plus, RefreshCw, RotateCcw } from 'lucide-react'
import { CopyButton } from './CopyButton'
import { defaults, generate, groups, maxLength, minLength, similar, type Settings } from './password'

const options = groups.map(({ value, name, example }) => ({
  value, label: <>{name} <code>{example}</code></>,
}))

function LengthControl({ length, onChange }: { length: number, onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)

  function change(value: number) {
    setDraft(null)
    if (value !== length) onChange(value)
  }

  return (
    <div className="setting length">
      <label htmlFor="length">密码长度</label>
      <div className="range">
        <span>{minLength}</span>
        <Slider ariaLabel="密码长度" min={minLength} max={maxLength} value={length}
          tooltip="never" onChange={n => change(Number(n))} />
        <span>{maxLength}</span>
      </div>
      <div className="stepper">
        <button aria-label="减少长度" disabled={length === minLength} onClick={() => change(length - 1)}><Minus size={18} /></button>
        <input id="length" inputMode="numeric" type="number" min={minLength} max={maxLength}
          value={draft ?? length} onFocus={e => e.target.select()}
          onChange={e => {
            const n = e.target.valueAsNumber
            if (Number.isInteger(n) && n >= minLength && n <= maxLength) change(n)
            else setDraft(e.target.value)
          }}
          onBlur={() => {
            if (draft) change(Math.max(minLength, Math.min(maxLength, Math.round(Number(draft)))))
            else setDraft(null)
          }}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
        <button aria-label="增加长度" disabled={length === maxLength} onClick={() => change(length + 1)}><Plus size={18} /></button>
      </div>
    </div>
  )
}

export function PasswordTool() {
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
            <span className={'strength level-' + password.level}>
              <span className="meter" aria-hidden="true">
                {[1, 2, 3, 4].map(n => <i key={n} className={n <= password.level ? 'filled' : ''} />)}
              </span>
              <span className="govuk-visually-hidden">密码强度</span>
              {['弱', '中等', '强', '很强'][password.level - 1]}
            </span>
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
      <LengthControl length={settings.length} onChange={length => update({ length })} />
      <div className="setting">
        <Checkboxes name="characters" small legend="字符类型" options={options}
          value={settings.types} onChange={types => update({ types })} />
        {warning && <p className="warning" role="alert">请至少保留一种字符类型。</p>}
      </div>
      <div className="setting">
        <Checkboxes name="exclude" small legend="附加选项"
          options={[{ value: 'similar', label: <>排除易混淆字符 <code>{[...similar].join(' ')}</code></> }]}
          value={settings.excludeSimilar ? ['similar'] : []} onChange={values => update({ excludeSimilar: !!values.length })} />
      </div>
    </>
  )
}

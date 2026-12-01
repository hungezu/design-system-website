import { useState } from 'react'
import { DSButton } from '../Button'
import { DSNumberField } from '../AdvancedFields'
import { useAICopy } from '../AI/shared'
import './WorkspacePatterns.css'

/** Show a declared CSS custom property and its resolved value in the same scope. */
export interface DSTokenInspectorProps {
  label: string
  token: string
  value: string
  source: string
  resolvedValue?: string
}
export function DSTokenInspector({ label, token, value, source, resolvedValue }: DSTokenInspectorProps) {
  const { copy, feedback } = useAICopy()
  const reference = '--' + token.replace(/^--/, '')
  return <section className="owned-token-inspector" aria-label={label}>
    <header><strong>{label}</strong><code>{reference}</code></header>
    <dl><div><dt>声明值</dt><dd><code>{value}</code></dd></div>
      {resolvedValue !== undefined && resolvedValue !== value && <div><dt>生效值</dt><dd><code>{resolvedValue}</code></dd></div>}
      <div><dt>来源</dt><dd>{source}</dd></div></dl>
    <footer><DSButton size="sm" onClick={() => copy('var(' + reference + ')')}>复制变量引用</DSButton><span role="status">{feedback}</span></footer>
  </section>
}

/** null inherits. A numeric override, including zero, remains independent of the parent. */
export interface DSInheritanceFieldProps {
  label: string
  inheritedValue: number
  inheritedFrom: string
  value?: number | null
  defaultValue?: number | null
  onChange?: (override: number | null) => void
  min?: number
  max?: number
  readOnly?: boolean
  unit?: string
}
export function DSInheritanceField({label, inheritedValue, inheritedFrom, value, defaultValue = null, onChange, min, max, readOnly, unit}: DSInheritanceFieldProps) {
  const [local, setLocal] = useState(defaultValue)
  const override = value === undefined ? local : value
  const inherits = override === null
  function update(next: number | null) {
    if (readOnly) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  return <section className="owned-inheritance-field" aria-label={label}>
    <div><DSNumberField label={unit ? label + '（' + unit + '）' : label} value={override ?? inheritedValue} minValue={min} maxValue={max}
      isReadOnly={readOnly || inherits} onChange={next => { if (Number.isFinite(next) && !inherits) update(next) }} />
      <span className="owned-inheritance-field__source" role="status">{inherits ? '沿用' + inheritedFrom : '独立设置'}</span></div>
    {!readOnly && <DSButton size="sm" onClick={() => update(inherits ? inheritedValue : null)}>{inherits ? '自定义' : '恢复继承'}</DSButton>}
  </section>
}


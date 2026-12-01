import { useEffect, useId, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { ArrowUp } from 'lucide-react'
import { DSButton } from '../Button'
import { DSNumberField } from '../AdvancedFields'
import './DocumentTools.css'

export interface DSAffixProps { children: ReactNode; edge?: 'top' | 'bottom'; offset?: CSSProperties['top'] }
export function DSAffix({ children, edge = 'top', offset = 0 }: DSAffixProps) {
  return <div className="owned-affix" style={{ [edge]: offset }}>{children}</div>
}

export interface DSAnchorProps {
  label: string
  items: readonly { id: string; label: string }[]
  currentId?: string
  onNavigate?: (id: string) => void
}
const scrollBehavior = (): ScrollBehavior => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

export function DSAnchor({ label, items, currentId, onNavigate }: DSAnchorProps) {
  const [selected, setSelected] = useState<string>()
  return <nav className="owned-anchor" aria-label={label}><ul>{items.map(item =>
    <li key={item.id}><a href={`#${encodeURIComponent(item.id)}`} aria-current={(currentId ?? selected) === item.id ? 'location' : undefined}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
        const section = document.getElementById(item.id)
        if (!section) return
        event.preventDefault()
        section.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
        if (!section.hasAttribute('tabindex') && section.tabIndex < 0) {
          section.setAttribute('tabindex', '-1')
          section.addEventListener('blur', () => section.removeAttribute('tabindex'), { once: true })
        }
        section.focus({ preventScroll: true })
        setSelected(item.id)
        onNavigate?.(item.id)
      }}>{item.label}</a></li>)}</ul></nav>
}

export interface DSBackTopProps {
  containerRef?: RefObject<HTMLElement | null>
  threshold?: number
  label?: string
}
export function DSBackTop({ containerRef, threshold = 160, label = '返回顶部' }: DSBackTopProps) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const container = containerRef?.current
    const target = container ?? window
    const update = () => setVisible((container?.scrollTop ?? window.scrollY) >= Math.max(0, threshold))
    update()
    target.addEventListener('scroll', update, { passive: true })
    return () => target.removeEventListener('scroll', update)
  }, [containerRef, threshold])
  if (!visible) return null
  return <DSButton size="sm" icon={<ArrowUp size={14} aria-hidden="true" />} onClick={() => {
    const container = containerRef?.current
    const focusTarget = container ?? document.querySelector<HTMLElement>('main') ?? document.body
    if (focusTarget.tabIndex < 0 && !focusTarget.hasAttribute('tabindex')) {
      focusTarget.setAttribute('tabindex', '-1')
      focusTarget.addEventListener('blur', () => focusTarget.removeAttribute('tabindex'), { once: true })
    }
    focusTarget.focus({ preventScroll: true })
    ;(container ?? window).scrollTo({ top: 0, behavior: scrollBehavior() })
  }}>{label}</DSButton>
}

export type RangeInputValue = readonly [number | null, number | null]
export interface DSRangeInputProps {
  label: string
  value?: RangeInputValue
  defaultValue?: RangeInputValue
  onChange?: (range: RangeInputValue) => void
  disabled?: boolean
  readOnly?: boolean
  min?: number
  max?: number
  unit?: string
}
export function DSRangeInput({ label, value, defaultValue = [null, null], onChange, disabled, readOnly, min, max, unit }: DSRangeInputProps) {
  const errorId=useId()
  const [draft, setDraft] = useState<RangeInputValue>(defaultValue)
  const range = value ?? draft
  const reversed = range[0] !== null && range[1] !== null && range[0] > range[1]
  function change(index: number, number: number) {
    const part = Number.isFinite(number) ? number : null
    const next: RangeInputValue = index === 0 ? [part, range[1]] : [range[0], part]
    if (value === undefined) setDraft(next)
    onChange?.(next)
  }
  return <fieldset className="owned-range-input" disabled={disabled} aria-invalid={reversed||undefined} aria-describedby={reversed?errorId:undefined}>
    <legend>{label}{unit&&<span className="owned-range-input__unit">（{unit}）</span>}</legend>
    <div>{range.map((number, index) => <DSNumberField key={index} label={index === 0 ? '起始值' : '结束值'}
      minValue={min} maxValue={max} value={number ?? NaN} onChange={part => change(index, part)}
      isDisabled={disabled} isReadOnly={readOnly} isInvalid={index === 1 && reversed}
      errorMessage={index === 1 && reversed ? <span id={errorId}>结束值应大于或等于起始值</span> : undefined} />)}</div>
  </fieldset>
}


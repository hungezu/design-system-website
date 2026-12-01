import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Dialog, Heading, Radio, RadioGroup } from 'react-aria-components'
import { Star } from 'lucide-react'
import { DSAvatar } from '../Content'
import { Button, DSButton } from '../Button'
import { ScopedPopover } from '../../theme/PreviewScope'
import './OptionalPatterns.css'

export interface DSCommentProps {
  author: string
  avatarSrc?: string
  date?: string
  dateTime?: string
  children: ReactNode
  replies?: ReactNode
  onReply?: () => void
}
export function DSComment({ author, avatarSrc, date, dateTime, children, replies, onReply }: DSCommentProps) {
  const id = useId()
  return <article className="owned-comment" aria-labelledby={id}>
    <span aria-hidden="true"><DSAvatar name={author} src={avatarSrc} /></span>
    <div><header><strong id={id}>{author}</strong>{date && <time dateTime={dateTime}>{date}</time>}</header>
      <div className="owned-comment__body">{children}</div>
      {onReply && <DSButton variant="tertiary" size="sm" onClick={onReply} aria-label={`回复${author}`}>回复</DSButton>}
      {replies && <div className="owned-comment__replies">{replies}</div>}
    </div>
  </article>
}

export interface DSRateProps {
  label: string
  max?: number
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  readOnly?: boolean
  disabled?: boolean
}
export function DSRate({ label, max = 5, value, defaultValue = 0, onChange, readOnly, disabled }: DSRateProps) {
  const limit = Math.max(1, Math.min(10, Math.floor(max) || 5))
  const [saved, setSaved] = useState(defaultValue)
  const [hovered, setHovered] = useState<number | null>(null)
  const selected = Math.min(limit, Math.max(0, Math.round(value ?? saved)))
  if (readOnly) return <span className="owned-rate-readonly" role="img" aria-label={`${label}，${selected} 分，满分 ${limit} 分`}>
    <Star aria-hidden="true" size={16} /> {selected} / {limit}</span>
  return <RadioGroup className="owned-rate" aria-label={label} orientation="horizontal" value={String(selected)} isDisabled={disabled}
    onChange={key => { const next = Number(key); setHovered(null); if (value === undefined) setSaved(next); onChange?.(next) }}>
    {Array.from({ length: limit }, (_, i) => i + 1).map(n => <Radio key={n} value={String(n)} aria-label={`${n} 分`}
      data-filled={n <= ((!disabled && hovered) || selected) || undefined}
      onHoverStart={() => setHovered(n)} onHoverEnd={() => setHovered(null)}><Star size={18} aria-hidden="true" /></Radio>)}
  </RadioGroup>
}

export interface DSSwiperProps {
  label: string
  slides: readonly { id: string; label: string; content: ReactNode }[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
}
export function DSSwiper({ label, slides, index, defaultIndex = 0, onIndexChange }: DSSwiperProps) {
  const [saved, setSaved] = useState(defaultIndex)
  const current = Math.max(0, Math.min(slides.length - 1, Math.trunc(index ?? saved) || 0))
  const touch = useRef<{ x: number; y: number } | null>(null)
  function move(next: number) {
    if (next < 0 || next >= slides.length || next === current) return
    if (index === undefined) setSaved(next)
    onIndexChange?.(next)
  }
  return <section className="owned-swiper" aria-label={label} aria-roledescription="轮播">
    {slides.length ? <>
      <div className="owned-swiper__slide" key={slides[current].id} role="group" aria-roledescription="幻灯片" aria-label={slides[current].label}
        onTouchStart={event => { const point = event.touches[0]; touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={event => {
          const start = touch.current
          touch.current = null
          if (!start || !event.changedTouches.length) return
          const dx = event.changedTouches[0].clientX - start.x
          if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(event.changedTouches[0].clientY - start.y) * 2) move(current + (dx < 0 ? 1 : -1))
        }}>{slides[current].content}</div>
      <div className="owned-swiper__controls"><DSButton size="sm" disabled={current === 0} onClick={() => move(current - 1)}>上一张</DSButton>
        <span role="status">{current + 1} / {slides.length} · {slides[current].label}</span>
        <DSButton size="sm" disabled={current === slides.length - 1} onClick={() => move(current + 1)}>下一张</DSButton></div>
    </> : <p>暂无内容</p>}
  </section>
}

export interface DSGuideProps {
  steps: readonly { id: string; title: string; content: ReactNode; targetId?: string }[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  label?: string
}
export function DSGuide({ steps, open, onOpenChange, label = '开始引导' }: DSGuideProps) {
  const [internal, setInternal] = useState(false)
  const [index, setIndex] = useState(0)
  const visible = open ?? internal
  const trigger = useRef<HTMLButtonElement>(null)
  const target = useRef<HTMLElement>(null)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const step = steps[Math.min(index, steps.length - 1)]
  useLayoutEffect(() => {
    if (!visible) { setIndex(0); setAnchor(null); return }
    const el = (step?.targetId && document.getElementById(step.targetId)) || trigger.current
    target.current = el
    setAnchor(el)
    if (!el || el === trigger.current) return
    const marked = el.hasAttribute('data-guide-target')
    el.setAttribute('data-guide-target', '')
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    return () => { if (!marked) el.removeAttribute('data-guide-target') }
  }, [visible, step?.id, step?.targetId])
  function toggle(next: boolean) {
    if (open === undefined) setInternal(next)
    onOpenChange?.(next)
  }
  const wasVisible = useRef(false)
  useEffect(() => {
    if (wasVisible.current && !visible) trigger.current?.focus({ preventScroll: true })
    wasVisible.current = visible
  }, [visible])
  return <><Button ref={trigger} priority="secondary" appearance="outline" tone="neutral" aria-haspopup="dialog" aria-expanded={visible && !!step}
    disabled={!steps.length} onClick={() => toggle(true)}>{label}</Button>
    {step && anchor && <ScopedPopover key={step.id} triggerRef={target} isOpen={visible} onOpenChange={toggle} placement="bottom start"
      className="owned-guide-panel" offset={8}><Dialog>{({ close }) => <>
        <Heading slot="title">{step.title}</Heading><div>{step.content}</div><footer><span>{index + 1} / {steps.length}</span>
          <DSButton size="sm" onClick={close}>关闭引导</DSButton>
          {index > 0 && <DSButton size="sm" onClick={() => setIndex(index - 1)}>上一步</DSButton>}
          <DSButton size="sm" variant="primary" onClick={() => index >= steps.length - 1 ? toggle(false) : setIndex(index + 1)}>{index >= steps.length - 1 ? '完成' : '下一步'}</DSButton>
        </footer></>}</Dialog></ScopedPopover>}
  </>
}

export interface DSStickyToolProps {
  label: string
  actions: readonly { id: string; label: string; icon?: ReactNode; disabled?: boolean; onPress: () => void }[]
}
export function DSStickyTool({ label, actions }: DSStickyToolProps) {
  if (!actions.length) return null
  return <div className="owned-sticky-tool" role="group" aria-label={label}>
    {actions.map(action => <DSButton key={action.id} size="sm" disabled={action.disabled} icon={action.icon}
      onClick={action.onPress}>{action.label}</DSButton>)}</div>
}


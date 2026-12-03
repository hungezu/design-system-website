import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ScopedPopover } from '../../theme/PreviewScope'
import '../Select/Select.css'
import './Mention.css'

export interface DSMentionOption {
  id: string
  label: string
  /** Text after the trigger when selected. Defaults to label. */
  insertText?: string
  disabled?: boolean
}
export interface DSMentionQuery {
  trigger: string
  query: string
  /** UTF-16 offsets for the token being replaced, including the trigger. */
  start: number
  end: number
}
export interface DSMentionProps {
  label: string
  options: DSMentionOption[]
  triggers?: string[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSelect?: (option: DSMentionOption, query: DSMentionQuery) => void
  onQueryChange?: (query: DSMentionQuery | null) => void
  /** Set false when the supplied options have already been filtered by a server. */
  filterOptions?: boolean
  loading?: boolean
  loadError?: string
  disabled?: boolean
  readOnly?: boolean
  name?: string
  placeholder?: string
}

const defaultTriggers = ['@']
const tokenCharacters = /^[\p{L}\p{M}\p{N}_-]*/u

function findQuery(text: string, caret: number, triggers: string[]): DSMentionQuery | null {
  const prefix = text.slice(0, caret)
  let match: DSMentionQuery | null = null
  for (const trigger of triggers) {
    if (!trigger || /\s/u.test(trigger)) continue
    const start = prefix.lastIndexOf(trigger)
    if (start < 0 || (match && start < match.start)) continue
    // An @ inside an email is ordinary text. Adjacent CJK prose (请@编辑) is valid.
    if (trigger === '@' && start > 0 && /[a-z0-9._+-]/i.test(text[start - 1])) continue
    const query = prefix.slice(start + trigger.length)
    if (query.match(tokenCharacters)?.[0] !== query) continue
    const remaining = text.slice(caret).match(tokenCharacters)?.[0] ?? ''
    match = { trigger, query, start, end: caret + remaining.length }
  }
  return match
}

export function DSMention({ label, options, triggers = defaultTriggers, value, defaultValue = '', onChange, onSelect,
  onQueryChange, filterOptions = true, loading, loadError, disabled, readOnly, name, placeholder }: DSMentionProps) {
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-options`
  const input = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(defaultValue)
  const text = value ?? draft
  const [caret, setCaret] = useState<number | null>(null)
  const [composing, setComposing] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const pendingSelection = useRef<{ text: string; position: number } | null>(null)
  const query = useMemo(() => caret !== null && !composing && !disabled && !readOnly
    ? findQuery(text, caret, triggers) : null, [text, caret, triggers, composing, disabled, readOnly])
  const open = Boolean(query) && !dismissed
  const publishedQuery = open ? query : null
  const notify = useRef(onQueryChange)
  notify.current = onQueryChange
  const previousQuery = useRef<DSMentionQuery | null>(null)
  useEffect(() => {
    const previous = previousQuery.current
    if (previous?.query === publishedQuery?.query && previous?.trigger === publishedQuery?.trigger
      && previous?.start === publishedQuery?.start && previous?.end === publishedQuery?.end) return
    previousQuery.current = publishedQuery
    notify.current?.(publishedQuery)
  }, [publishedQuery])

  const available = useMemo(() => {
    if (!open || !query || loading || loadError) return []
    const search = query.query.toLocaleLowerCase()
    return filterOptions && search ? options.filter(option =>
      [option.label, option.insertText, option.id].some(word => word?.toLocaleLowerCase().includes(search))) : options
  }, [open, query, options, loading, loadError, filterOptions])
  const enabled = available.filter(option => !option.disabled)
  const active = enabled.find(option => option.id === activeId) ?? enabled[0]
  const activeDomId = active ? `${listId}-${available.indexOf(active)}` : undefined
  useEffect(() => {
    if (activeDomId) document.getElementById(activeDomId)?.scrollIntoView?.({ block: 'nearest' })
  }, [activeDomId])
  useLayoutEffect(() => {
    const pending = pendingSelection.current
    if (!pending) return
    pendingSelection.current = null
    if (text === pending.text) input.current?.setSelectionRange(pending.position, pending.position)
  })

  function change(next: string) {
    if (value === undefined) setDraft(next)
    onChange?.(next)
  }
  function updateCaret(field: HTMLInputElement) {
    const next = field.selectionStart === field.selectionEnd ? field.selectionStart : null
    if (next !== caret) {
      setCaret(next)
      setDismissed(false)
      setActiveId(null)
    }
  }
  function choose(option: DSMentionOption) {
    if (!open || !query || option.disabled || disabled || readOnly) return
    const suffix = text.slice(query.end)
    const separator = suffix === '' ? ' ' : ''
    const inserted = query.trigger + (option.insertText ?? option.label) + separator
    const next = text.slice(0, query.start) + inserted + suffix
    const position = query.start + inserted.length
    pendingSelection.current = { text: next, position }
    setDismissed(true)
    setCaret(position)
    change(next)
    onSelect?.(option, query)
  }
  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (composing || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || !query) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      setDismissed(true)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setDismissed(false)
      } else if (active && enabled.length) {
        const delta = event.key === 'ArrowDown' ? 1 : -1
        const next = (enabled.indexOf(active) + delta + enabled.length) % enabled.length
        setActiveId(enabled[next].id)
      }
    } else if (event.key === 'Enter' && open && active) {
      event.preventDefault()
      choose(active)
    }
  }
  const status = loadError || (loading ? '正在加载提及候选' : available.length ? '' : '没有匹配的提及候选')
  return <div className="owned-mention">
    <label htmlFor={inputId} className="owned-field-label">{label}</label>
    <input id={inputId} ref={input} className="owned-field-surface" type="text" role="combobox" value={text} name={name}
      disabled={disabled} readOnly={readOnly} placeholder={placeholder} autoComplete="off" aria-autocomplete="list"
      aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={open ? activeDomId : undefined}
      onFocus={event => updateCaret(event.currentTarget)} onBlur={() => { setCaret(null); setActiveId(null); setDismissed(false) }}
      onSelect={event => updateCaret(event.currentTarget)} onKeyDown={handleKey}
      onCompositionStart={() => setComposing(true)} onCompositionEnd={event => { setComposing(false); updateCaret(event.currentTarget) }}
      onChange={event => { setDismissed(false); setActiveId(null); updateCaret(event.currentTarget); change(event.currentTarget.value) }} />
    <ScopedPopover triggerRef={input} trigger="ComboBox" isNonModal isKeyboardDismissDisabled isOpen={open}
      onOpenChange={next => { if (!next) setDismissed(true) }} shouldCloseOnInteractOutside={el => el !== input.current}
      placement="bottom start" className="owned-select__popover owned-mention__popover">
      <div role="listbox" aria-label={`${label}的提及候选`} id={listId} aria-busy={loading || undefined} className="owned-select__listbox">
        {available.map((option, index) => <div key={option.id} id={`${listId}-${index}`} role="option"
          aria-selected={option === active} aria-disabled={option.disabled || undefined} data-disabled={option.disabled || undefined}
          data-focused={option === active || undefined} className="owned-select__option"
          onPointerDown={event => { if (event.button === 0) event.preventDefault() }}
          onPointerMove={() => { if (!option.disabled) setActiveId(option.id) }} onClick={() => choose(option)}>{option.label}</div>)}
      </div>
      {status && <div className="owned-mention__status" role="status">{status}</div>}
    </ScopedPopover>
  </div>
}

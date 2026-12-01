import { useEffect, useRef, useState } from 'react'
import { Check, Copy, CircleAlert } from 'lucide-react'
import { DSButton, type DSButtonProps } from '../Button'
import './CopyButton.css'

export type CopyButtonStatus = 'idle' | 'copying' | 'success' | 'error'
export interface DSCopyButtonProps extends Omit<DSButtonProps, 'children' | 'onClick' | 'onCopy' | 'icon' | 'loading' | 'aria-busy'> {
  text: string
  label?: string
  iconOnly?: boolean
  /** Optional host-owned feedback. Copying itself always remains a user action. */
  status?: CopyButtonStatus
  feedbackDuration?: number
  onStatusChange?: (status: CopyButtonStatus) => void
  onCopy?: (text: string) => void
  onCopyError?: (error: unknown) => void
}

/** Copy text without reading the clipboard or changing the user's selection. */
export function DSCopyButton({ text, label = '复制', iconOnly = false, status, feedbackDuration = 2000, onStatusChange, onCopy, onCopyError, disabled, className = '', ...props }: DSCopyButtonProps) {
  const [localStatus, setLocalStatus] = useState<CopyButtonStatus>('idle')
  const [announcement, setAnnouncement] = useState('')
  const pending = useRef(false)
  const sequence = useRef(0)
  const lastMessage = useRef('')
  const currentText = useRef(text)
  currentText.current = text
  useEffect(() => () => { sequence.current += 1 }, [])
  useEffect(() => { setLocalStatus('idle'); setAnnouncement('') }, [text])
  const displayed = status ?? localStatus
  useEffect(() => {
    if (displayed !== 'success' && displayed !== 'error') return
    if (!Number.isFinite(feedbackDuration) || feedbackDuration <= 0) return
    const timer = setTimeout(() => { setLocalStatus('idle'); setAnnouncement(''); onStatusChange?.('idle') }, feedbackDuration)
    return () => clearTimeout(timer)
  }, [displayed, feedbackDuration, onStatusChange])
  const update = (next: CopyButtonStatus) => { setLocalStatus(next); onStatusChange?.(next) }
  const copy = async () => {
    if (pending.current || disabled || displayed === 'copying') return
    pending.current = true
    const run = ++sequence.current
    const copiedText = text
    update('copying')
    setAnnouncement('正在复制')
    let outcome: 'success' | 'error'
    let error: unknown
    try { await navigator.clipboard.writeText(copiedText); outcome = 'success' }
    catch (reason) { error = reason; outcome = 'error' }
    if (run !== sequence.current) return
    pending.current = false
    // A completion for the previous value must not label the new value as copied.
    if (currentText.current !== copiedText) return
    update(outcome)
    let message = outcome === 'success' ? '已复制' : '复制失败，请手动选择内容。'
    if (message === lastMessage.current) message += '\u00a0'
    lastMessage.current = message
    setAnnouncement(message)
    if (outcome === 'success') onCopy?.(copiedText)
    else onCopyError?.(error)
  }
  return <span className="owned-copy-button" role="group" aria-label={label} aria-busy={displayed==='copying'||undefined} data-copy-status={displayed}>
    <DSButton {...props} className={className} type="button" aria-label={iconOnly ? label : props['aria-label']} disabled={disabled} onClick={copy}
      icon={displayed === 'success' ? <Check size={16} aria-hidden="true" /> : displayed === 'error' ? <CircleAlert size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}>{iconOnly ? undefined : label}</DSButton>
    <span className="owned-copy-button__feedback" role="status">{announcement || (displayed === 'error' ? '复制失败，可重试' : displayed === 'success' ? '已复制' : displayed === 'copying' ? '正在复制' : '')}</span>
  </span>
}

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check } from 'lucide-react'

export interface ComponentCodeBlockProps {
  code: string
  label: string
  id?: string
  contextKey: string
  children?: ReactNode
  disclosure?: { summary: string; copyLabel: string; action?: ReactNode }
}

export function ComponentCodeBlock({ code, label, id, contextKey, children, disclosure }: ComponentCodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const requestSequence = useRef(0)
  const [feedback, setFeedback] = useState('')
  const [copying, setCopying] = useState(false)
  const invalidatePending = useCallback(() => { requestSequence.current++ }, [])

  useLayoutEffect(() => {
    invalidatePending()
    setFeedback('')
    setCopying(false)
    return invalidatePending
  }, [code, contextKey, id, invalidatePending, label])

  const copy = async () => {
    const ticket = ++requestSequence.current
    const isCurrent = () => ticket === requestSequence.current
    setCopying(true)
    setFeedback(`正在复制${label}…`)
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(code)
      if (isCurrent()) setFeedback(`${label}已复制。`)
    } catch {
      if (isCurrent()) {
        if (detailsRef.current) detailsRef.current.open = true
        setFeedback(`无法访问剪贴板，请选择${label}后使用系统快捷键复制。`)
      }
    } finally {
      if (isCurrent()) setCopying(false)
    }
  }

  const select = () => {
    const pre = preRef.current
    if (!pre) return
    requestSequence.current++
    setCopying(false)
    pre.focus({ preventScroll: true })
    const selection = window.getSelection()
    if (!selection) {
      setFeedback(`请手动选择${label}后使用系统快捷键复制。`)
      return
    }
    const range = document.createRange()
    range.selectNodeContents(pre)
    selection.removeAllRanges()
    selection.addRange(range)
    setFeedback(`已选择${label}，请使用 Ctrl+C 或 ⌘C 复制。`)
  }

  const codePreview = <pre ref={preRef} tabIndex={0} aria-label={label} style={{ maxWidth: '100%', overflow: 'auto' }}><code>{code}</code></pre>
  const selectAction = <button type="button" className="secondary-action" onClick={select}>选择{label}</button>
  return <div id={id} className="component-code component-code-block" style={{ minWidth: 0, maxWidth: '100%' }}>
    {!disclosure && codePreview}
    <div className="component-code-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-8)', marginTop: 'var(--spacing-8)' }}>
      {disclosure?.action}
      <button type="button" className="secondary-action" aria-busy={copying || undefined} onClick={() => void copy()}>
        <Check size={14} aria-hidden="true" style={{ visibility: feedback === `${label}已复制。` ? 'visible' : 'hidden' }} />
        {disclosure?.copyLabel ?? `复制${label}`}
      </button>
      {!disclosure && selectAction}
    </div>
    <p role="status" aria-live="polite">{feedback}</p>
    {disclosure ? <details ref={detailsRef}><summary>{disclosure.summary}</summary>{children}{codePreview}{selectAction}</details> : children}
  </div>
}

import { useCallback, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { publicIconRuntimeId } from '../data/assets/icons'
import { DSButton, getIcon } from '../runtime'
import './PublicIconUsage.css'

interface Props { resourceId: string; resourceName: string; previewRef: RefObject<HTMLElement | null> }
type CopyKind = 'id' | 'usage'

/** Uses the actual DSIcon preview as its adapter/Profile receipt; no private Runtime API. */
export function PublicIconUsage({ resourceId, resourceName, previewRef }: Props) {
  const { user } = useAccess(), location = useLocation()
  const runtimeId = publicIconRuntimeId(resourceId)
  const registry = runtimeId ? getIcon(runtimeId) : undefined
  const metadataReason = !/^\/assets\/[^/]+\/?$/.test(location.pathname) ? '此取用区仅提供当前公共基线，不提供项目或历史消费用法。'
    : !runtimeId ? '此资源没有当前公共图标映射，未生成调用用法。'
      : !registry ? '当前 Runtime Registry 未提供此语义 ID。'
        : registry.status !== 'published' ? `此图标当前为 ${registry.status}，不提供新的调用用法。`
          : registry.defaultRepresentation !== 'icon' ? '此语义当前以文字表达，不生成图标调用用法。'
            : !resourceName.trim() ? '当前资源缺少可访问名称，未生成独立含义图标用法。' : ''
  const episode = useMemo(() => ({ resourceId, resourceName, runtimeId, account: user.id, pathname: location.pathname, search: location.search, hash: location.hash, key: location.key }), [resourceId, resourceName, runtimeId, user.id, location.pathname, location.search, location.hash, location.key])
  const current = useRef<typeof episode | null>(null), sequence = useRef(0), manual = useRef<HTMLTextAreaElement>(null)
  const [receipt, setReceipt] = useState<{ episode: typeof episode; valid: boolean } | null>(null)
  const [copy, setCopy] = useState<{ episode: typeof episode; kind: CopyKind; state: 'pending' | 'success' | 'manual'; text: string; message: string } | null>(null)
  const inspect = useCallback(() => {
    if (metadataReason || !runtimeId || !previewRef.current?.isConnected) return false
    const icons = Array.from(previewRef.current.querySelectorAll<HTMLElement>('.icon-detail-preview__variants .ds-icon'))
    return icons.length === 2 && icons.every(node => node.dataset.icon === runtimeId && node.dataset.iconStatus === 'published' && !node.classList.contains('ds-icon--missing') && Boolean(node.querySelector('svg')))
  }, [metadataReason, runtimeId, previewRef])
  useLayoutEffect(() => {
    current.current = episode
    sequence.current++; setCopy(null)
    let active = true
    const refresh = (changed = false) => {
      if (!active || current.current !== episode) return
      // Even an A→B→A DOM mutation batch invalidates any earlier copy attempt.
      if (changed) { sequence.current++; setCopy(null) }
      setReceipt({ episode, valid: inspect() })
    }
    refresh()
    const observer = new MutationObserver(() => refresh(true))
    if (previewRef.current) observer.observe(previewRef.current, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-icon', 'data-icon-status'] })
    return () => { active = false; observer.disconnect(); if (current.current === episode) current.current = null }
  }, [episode, inspect, previewRef])
  const currentCopy = copy?.episode === episode ? copy : null
  const available = !metadataReason && receipt?.episode === episode && receipt.valid
  const usage = runtimeId ? `<DSIcon name={${JSON.stringify(runtimeId)}} size="sm" decorative={false} label={${JSON.stringify(resourceName)}} />` : ''
  useLayoutEffect(() => {
    if (currentCopy?.state !== 'manual' || !available || current.current !== episode) return
    manual.current?.focus({ preventScroll: true })
    manual.current?.setSelectionRange(0, currentCopy.text.length)
  }, [currentCopy, available, episode])
  const copyText = async (kind: CopyKind) => {
    if (!available || !runtimeId || !inspect()) return
    const text = kind === 'id' ? runtimeId : usage, label = kind === 'id' ? '语义 ID' : 'JSX 用法'
    const ticket = ++sequence.current
    const isCurrent = () => current.current === episode && sequence.current === ticket && inspect()
    setCopy({ episode, kind, state: 'pending', text, message: `正在复制${label}…` })
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(text)
      if (isCurrent()) setCopy({ episode, kind, state: 'success', text, message: `${label}已复制。` })
    } catch {
      if (isCurrent()) setCopy({ episode, kind, state: 'manual', text, message: `未能自动复制${label}，已选中原内容，可使用系统复制快捷键。` })
    }
  }
  const select = (kind: CopyKind) => {
    if (!available || !runtimeId || !inspect()) return
    sequence.current++
    setCopy({ episode, kind, state: 'manual', text: kind === 'id' ? runtimeId : usage, message: `已选中${kind === 'id' ? '语义 ID' : 'JSX 用法'}，可使用系统复制快捷键。` })
  }
  return <section className="public-icon-usage" aria-labelledby="public-icon-usage-title">
    <h2 id="public-icon-usage-title">取用此图标</h2>
    <p>当前公共基线的 JSX 用法，以工程已接入 DSIcon 为前提。消费前请核对组件包导出与 Icon Profile；不能推定项目或历史组件包提供同一入口。</p>
    {metadataReason ? <p role="status">{metadataReason}</p> : !receipt || receipt.episode !== episode ? <p role="status">正在核对当前 Runtime 实际渲染…</p> : !available ? <p role="status">当前 Runtime 或 Icon Profile 未提供此图标的可调用渲染，未生成用法。</p> : <>
      <dl><div><dt>语义 ID</dt><dd><code>{runtimeId}</code></dd></div></dl>
      <pre aria-label="图标 JSX 用法"><code>{usage}</code></pre>
      <p>已有文字或按钮可访问名称时可使用 decorative；单独有意义的图标需提供 label。</p>
      <div className="public-icon-usage__actions"><DSButton variant="secondary" disabled={currentCopy?.state === 'pending'} onClick={() => void copyText('id')}>复制语义 ID</DSButton><DSButton variant="secondary" disabled={currentCopy?.state === 'pending'} onClick={() => void copyText('usage')}>复制用法</DSButton><DSButton variant="tertiary" onClick={() => select('usage')}>选择 JSX 用法</DSButton></div>
      {currentCopy && <p role="status" aria-live="polite">{currentCopy.message}</p>}
      {currentCopy?.state === 'manual' && <div><textarea ref={manual} readOnly rows={currentCopy.kind === 'id' ? 1 : 3} aria-label={currentCopy.kind === 'id' ? '手动复制语义 ID' : '手动复制 JSX 用法'} value={currentCopy.text}/><DSButton variant="secondary" onClick={() => { if (inspect()) { manual.current?.focus({ preventScroll: true }); manual.current?.setSelectionRange(0, currentCopy.text.length) } }}>再次选中内容</DSButton></div>}
    </>}
  </section>
}

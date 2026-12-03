import { useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import { Menu, MenuItem } from 'react-aria-components'
import { ScopedPopover } from '../../theme/PreviewScope'
import './ActionMenus.css'
import '../OverlaySurface.css'

export interface DSContextMenuItem { id: string; label: string; disabled?: boolean; icon?: ReactNode }
export interface DSContextMenuProps {
  label: string
  children: ReactNode
  items: DSContextMenuItem[]
  onAction?: (id: string) => void
  disabled?: boolean
}

/** A local action menu; keyboard invocation anchors to the focused target, not a stale pointer. */
export function DSContextMenu({ label, children, items, onAction, disabled = false }: DSContextMenuProps) {
  const target = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const menu = useRef<HTMLDivElement>(null)
  const restoreFrame = useRef<number | null>(null)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    if (!position) return
    const frame = requestAnimationFrame(() => {
      const first = menu.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
      ;(first ?? menu.current)?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [position])
  const close = () => {
    setPosition(null)
    const node = previousFocus.current?.isConnected ? previousFocus.current : target.current
    // Restore after the popover FocusScope has unmounted; otherwise its own
    // restoration can replace this focus with the document body.
    restoreFrame.current = requestAnimationFrame(() => { restoreFrame.current = null; if (node?.isConnected) node.focus({ preventScroll: true }) })
  }
  const open = (x: number, y: number) => {
    if (disabled || !items.length) return
    if (restoreFrame.current !== null) { cancelAnimationFrame(restoreFrame.current); restoreFrame.current = null }
    previousFocus.current = document.activeElement instanceof HTMLElement && target.current?.contains(document.activeElement)
      ? document.activeElement : target.current
    setPosition({ x, y })
  }
  return <>
    <div ref={target} className="owned-context-target" role="group" aria-label={label} aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0} aria-haspopup="menu" aria-expanded={Boolean(position)}
      onPointerDown={event => { if (position && event.button === 0) close() }}
      onContextMenu={event => { if (!disabled && items.length) { event.preventDefault(); open(event.clientX, event.clientY) } }}
      onKeyDown={event => {
        if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
          if (disabled || !items.length) return
          event.preventDefault()
          const node = event.target instanceof HTMLElement ? event.target : target.current
          const rect = node?.getBoundingClientRect()
          if (rect) open(rect.left, rect.bottom)
        }
      }}>{children}</div>
    <span ref={anchor} aria-hidden="true" className="owned-context-anchor" style={{ left: position?.x ?? 0, top: position?.y ?? 0 } as CSSProperties} />
    <ScopedPopover className="owned-action-popover" triggerRef={anchor} isOpen={Boolean(position)} onOpenChange={next => { if (!next) close() }} isNonModal
      shouldCloseOnInteractOutside={element => !target.current?.contains(element)} placement="bottom start" offset={0} shouldFlip>
      <Menu ref={menu} aria-label={label} autoFocus={false} className="owned-action-menu" onClose={close}
        disabledKeys={items.filter(item => item.disabled).map(item => item.id)} onAction={key => { onAction?.(String(key)); close() }}>
        {items.map(item => <MenuItem key={item.id} id={item.id} textValue={item.label} className="owned-action-menu__item">
          {item.icon && <span className="owned-action-menu__icon" aria-hidden="true">{item.icon}</span>}<span className="owned-action-menu__label">{item.label}</span>
        </MenuItem>)}
      </Menu>
    </ScopedPopover>
  </>
}

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Menu, MenuItem, SubmenuTrigger, Text, Keyboard, RootMenuTriggerStateContext } from 'react-aria-components'
import { useMenuTriggerState } from 'react-stately'
import { ScopedPopover } from '../../theme/PreviewScope'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import './ActionMenus.css'
import './Menubar.css'
import '../OverlaySurface.css'

export interface DSMenubarAction { id: string; label: string; disabled?: boolean; shortcut?: string; children?: DSMenubarAction[] }
export interface DSMenubarMenu { id: string; label: string; disabled?: boolean; items: DSMenubarAction[] }
export interface DSMenubarProps { label: string; menus: DSMenubarMenu[]; disabled?: boolean; onAction?: (id: string) => void }

/** Application commands, separate from page navigation and unrelated menu buttons. */
export function DSMenubar({ label, menus, disabled = false, onAction }: DSMenubarProps) {
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const intent = useRef(0)
  const [active, setActive] = useState<string | undefined>(undefined)
  const [open, setOpen] = useState<string | undefined>(undefined)
  const available = menus.filter(menu => !disabled && !menu.disabled && menu.items.length)
  const activeId = available.some(menu => menu.id === active) ? active : available[0]?.id
  const move = (from: string, direction: number) => {
    const index = available.findIndex(menu => menu.id === from)
    const next = available[(index + direction + available.length) % available.length]
    if (!next) return
    const epoch = ++intent.current
    setActive(next.id); setOpen(next.id)
    requestAnimationFrame(() => requestAnimationFrame(() => { if (intent.current === epoch) triggers.current.get(next.id)?.focus({ preventScroll: true }) }))
  }
  return <div role="menubar" aria-label={label} className="owned-menubar" aria-disabled={disabled || undefined} onPointerDownCapture={() => { intent.current++ }} onKeyDownCapture={() => { intent.current++ }}>
    {menus.map(menu => <MenubarRoot key={menu.id} menu={menu} disabled={disabled || !!menu.disabled || !menu.items.length}
      active={activeId === menu.id} open={open === menu.id} onFocus={() => setActive(menu.id)} onAction={onAction}
      register={node => { if (node) triggers.current.set(menu.id, node); else triggers.current.delete(menu.id) }}
      onOpenChange={next => setOpen(previous => next ? menu.id : previous === menu.id ? undefined : previous)}
      onReturn={() => { setOpen(undefined); setActive(menu.id) }}
      getIntent={() => intent.current}
      onHover={() => { if (open && open !== menu.id) move(menu.id, 0) }} onMove={direction => move(menu.id, direction)} />)}
  </div>
}

interface RootProps { menu: DSMenubarMenu; disabled: boolean; active: boolean; open: boolean; onFocus: () => void; onAction?: (id: string) => void; register: (node: HTMLButtonElement | null) => void; onOpenChange: (next: boolean) => void; onHover: () => void; onMove: (direction: number) => void; onReturn: () => void; getIntent: () => number }
function MenubarRoot({ menu, disabled, active, open, onFocus, onAction, register, onOpenChange, onHover, onMove, onReturn, getIntent }: RootProps) {
  const id = useId(), trigger = useRef<HTMLButtonElement>(null), popup = useRef<HTMLElement>(null)
  const suppressPreview = useRef(false), pointer = useRef(false)
  const wasOpen = useRef(open)
  useLayoutEffect(() => {
    if (wasOpen.current && !open) suppressPreview.current = true
    wasOpen.current = open
  }, [open])
  const returnFocus = useRef(false)
  const queueReturn = () => {
    const epoch = getIntent()
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const node = trigger.current, active = document.activeElement
      if (!node?.isConnected || getIntent() !== epoch) return
      // A later pointer/keyboard action or focus outside this menu bar owns the
      // new target. Never reclaim it merely to finish an older close animation.
      if (active && active !== document.body && active !== node && !popup.current?.contains(active) && active.closest('.owned-menubar') !== node.closest('.owned-menubar')) return
      onReturn(); suppressPreview.current = true; node.focus({ preventScroll: true })
    }))
  }
  const state = useMenuTriggerState({ isOpen: open && !disabled, onOpenChange: next => {
    if (!next) {
      suppressPreview.current = true
      if (returnFocus.current) queueReturn()
      returnFocus.current = false
    }
    onOpenChange(next)
  } })
  const enter = (last = false) => {
    const epoch = getIntent()
    state.open(last ? 'last' : 'first')
    requestAnimationFrame(() => {
      if (getIntent() !== epoch) return
      const items = popup.current?.querySelectorAll<HTMLElement>('[role="menu"] > [role="menuitem"]:not([aria-disabled="true"])')
      const item = last ? items?.[items.length - 1] : items?.[0]
      item?.focus()
    })
  }
  const menuKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    const node = event.target as HTMLElement, rootMenu = event.currentTarget.querySelector('[role="menu"]')
    if (node.closest('[role="menu"]') !== rootMenu || (event.key === 'ArrowRight' && node.getAttribute('aria-haspopup') === 'menu')) return
    event.preventDefault(); event.stopPropagation()
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    onMove((event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1))
  }
  const actions = (items: DSMenubarAction[], name: string, nested = false) => <Menu aria-label={name} className="owned-action-menu owned-menubar__menu" autoFocus={nested ? undefined : state.focusStrategy ?? false}
    disabledKeys={items.filter(item => item.disabled).map(item => item.id)} onClose={state.close} onAction={key => { onAction?.(String(key)); returnFocus.current = true; state.close(); onReturn(); queueReturn() }}>
    {items.map(item => item.children?.length ? <SubmenuTrigger key={item.id}>
      <MenuItem id={item.id} textValue={item.label} className="owned-action-menu__item"><Text slot="label" className="owned-action-menu__label">{item.label}</Text><DSIcon name="chevron-right" size="xs" decorative /></MenuItem>
      <ScopedPopover className="owned-action-popover owned-menubar__popover" placement="right top" offset={4}>{actions(item.children, item.label, true)}</ScopedPopover>
    </SubmenuTrigger> : <MenuItem key={item.id} id={item.id} textValue={item.label} className="owned-action-menu__item"><Text slot="label" className="owned-action-menu__label">{item.label}</Text>{item.shortcut && <Keyboard className="owned-menubar__shortcut">{item.shortcut}</Keyboard>}</MenuItem>)}
  </Menu>
  return <RootMenuTriggerStateContext.Provider value={state}>
    <button ref={node => { trigger.current = node; register(node) }} id={id} type="button" role="menuitem" className="owned-menubar__trigger"
      disabled={disabled} tabIndex={active && !disabled ? 0 : -1} aria-haspopup="menu" aria-expanded={state.isOpen}
      onPointerDown={() => { pointer.current = true; suppressPreview.current = false }}
      onPointerEnter={() => { if (!disabled) onHover() }}
      onFocus={() => { onFocus(); if (!suppressPreview.current && !pointer.current && !disabled) state.open(null); pointer.current = false }}
      onBlur={event => { const next = event.relatedTarget; if (next instanceof HTMLElement && !next.closest('.owned-menubar,.owned-menubar__popover')) suppressPreview.current = false }}
      onClick={event => { if (disabled) return; pointer.current = false; if (state.isOpen) state.close(); else state.open(event.detail === 0 ? 'first' : null) }}
      onKeyDown={event => {
        if (disabled) return
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) { event.preventDefault(); enter(event.key === 'ArrowUp' || event.key === 'End') }
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'; onMove((event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1)) }
        else if (event.key === 'Tab' && state.isOpen) state.close()
        else if (event.key === 'Escape' && state.isOpen) { event.preventDefault(); returnFocus.current = true; state.close() }
      }}>{menu.label}</button>
    <ScopedPopover ref={popup} className="owned-action-popover owned-menubar__popover" triggerRef={trigger} isOpen={state.isOpen} onOpenChange={state.setOpen} isNonModal placement="bottom start" offset={4}>
      <div onKeyDown={menuKeys} onKeyDownCapture={event => { if (event.key === 'Escape') returnFocus.current = true; else if (event.key === 'Tab') returnFocus.current = false }}>{actions(menu.items, menu.label)}</div>
    </ScopedPopover>
  </RootMenuTriggerStateContext.Provider>
}

import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button, Dialog, DialogTrigger } from 'react-aria-components'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { ScopedPopover } from '../design-system/theme/PreviewScope'
import './WorkbenchNavigation.css'

interface Item { id: string; label: string; to: string; state?: unknown; current?: boolean }
export function NavigationDisclosure({ label, items, contextKey, active = false }: { label: string; items: Item[]; contextKey: string; active?: boolean }) {
  const episode = useMemo(() => ({ contextKey }), [contextKey])
  const current = useRef<typeof episode | null>(null), panel = useRef<HTMLDivElement>(null), edge = useRef<'first' | 'last'>('first')
  const [opened, setOpened] = useState<typeof episode | null>(null)
  const open = opened === episode
  useLayoutEffect(() => { current.current = episode; return () => { if (current.current === episode) current.current = null } }, [episode])
  useLayoutEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => {
      if (current.current !== episode) return
      const links = Array.from(panel.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
      ;(edge.current === 'last' ? links.at(-1) : links[0])?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [open, episode])
  return <DialogTrigger isOpen={open} onOpenChange={value => { if (current.current === episode) { setOpened(value ? episode : null); if (!value) edge.current = 'first' } }}>
    <Button className="workbench-navigation-trigger" data-current={active || undefined} onKeyDown={event => {
      event.continuePropagation()
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); edge.current = event.key === 'ArrowUp' ? 'last' : 'first'; setOpened(episode) }
    }}>{label}<ChevronDown size={14} aria-hidden="true" /></Button>
    <ScopedPopover className="workbench-navigation-popover" placement="bottom end" offset={4}>
      <Dialog aria-label={`${label}导航`}>
        <div ref={panel} className="workbench-navigation-links" onKeyDown={event => {
          if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
          const links = Array.from(panel.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
          const index = links.indexOf(document.activeElement as HTMLAnchorElement)
          if (!links.length) return
          event.preventDefault(); event.stopPropagation()
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : (index + (event.key === 'ArrowUp' ? -1 : 1) + links.length) % links.length
          links[next]?.focus()
        }}>
          {items.map(item => <Link key={item.id} to={item.to} state={item.state} aria-current={item.current ? 'page' : undefined} onClick={event => {
            if (current.current !== episode) { event.preventDefault(); return }
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
            setOpened(null)
          }}>{item.label}</Link>)}
        </div>
      </Dialog>
    </ScopedPopover>
  </DialogTrigger>
}

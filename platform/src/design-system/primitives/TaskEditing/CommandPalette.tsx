import { useState, useRef, useEffect } from 'react'
import { ListBox, ListBoxItem, Text } from 'react-aria-components'
import { DSDialog } from '../Overlays'
import { DSInput } from '../TextField'
import './TaskEditing.css'

export interface CommandItem { id: string; label: string; description?: string; keywords?: string[]; disabled?: boolean }
export interface DSCommandPaletteProps {
  label?: string; items: CommandItem[]; open?: boolean; defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void; onAction?: (id: string) => void
  emptyMessage?: string
}
/** The host supplies authorized commands and owns the shortcut/trigger. */
export function DSCommandPalette({ label = '命令面板', items, open, defaultOpen = false, onOpenChange, onAction, emptyMessage = '没有匹配命令' }: DSCommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const [query, setQuery] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const visible = open ?? internalOpen
  const changeOpen = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next) }
  useEffect(() => { if (!visible) setQuery('') }, [visible])
  const filtered = items.filter(item => [item.label, item.description, ...(item.keywords ?? [])].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const execute = (id: string) => { if (!filtered.some(item => item.id === id && !item.disabled)) return; changeOpen(false); onAction?.(id) }
  return <DSDialog title={label} open={visible} onOpenChange={changeOpen} size="md">
    <div className="owned-command-palette" ref={root}>
      <div onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const options = root.current?.querySelectorAll<HTMLElement>('[role=option]:not([aria-disabled=true])')
          if (options?.length) { event.preventDefault(); options[event.key === 'ArrowDown' ? 0 : options.length - 1].focus() }
        } else if (event.key === 'Enter' && filtered.filter(item => !item.disabled).length === 1) { event.preventDefault(); execute(filtered.find(item => !item.disabled)!.id) }
      }}><DSInput autoFocus label="查找命令" value={query} onChange={setQuery} /></div>
      <ListBox className="owned-command-list" aria-label="匹配命令" items={filtered} disabledKeys={filtered.filter(item => item.disabled).map(item => item.id)} selectionMode="none" onAction={id => execute(String(id))}
        renderEmptyState={() => <p className="owned-command-empty">{emptyMessage}</p>}>
        {item => <ListBoxItem id={item.id} textValue={item.label} className="owned-command-item"><Text slot="label">{item.label}</Text>{item.description && <Text slot="description">{item.description}</Text>}</ListBoxItem>}
      </ListBox>
      <p className="owned-editing-hint">↑ ↓ 选择 · Enter 执行 · Esc 关闭</p>
    </div>
  </DSDialog>
}

import { MenuTrigger, Menu, MenuItem } from 'react-aria-components'
import { Button } from '../Button'
import { ScopedPopover } from '../../theme/PreviewScope'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import type { DSContextMenuItem } from './ContextMenu'
import './ActionMenus.css'
import '../OverlaySurface.css'

export interface DSSplitButtonProps {
  label: string
  menuLabel?: string
  items: DSContextMenuItem[]
  onPrimaryAction: () => void
  onAction?: (id: string) => void
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary'
}

/** Primary action and alternatives are independent buttons with the same shared button recipe. */
export function DSSplitButton({ label, menuLabel = `${label}的其他操作`, items, onPrimaryAction, onAction, disabled, loading, size = 'md', variant = 'primary' }: DSSplitButtonProps) {
  const shared = { size, disabled: disabled || loading, priority: variant, appearance: variant === 'primary' ? 'filled' as const : 'outline' as const, tone: variant === 'primary' ? 'brand' as const : 'neutral' as const }
  return <div role="group" aria-label={label} className="owned-split-button">
    <Button {...shared} loading={loading} onClick={onPrimaryAction}>{label}</Button>
    <MenuTrigger>
      <Button {...shared} disabled={shared.disabled || !items.length} aria-label={menuLabel} className="owned-split-button__trigger"><DSIcon name="chevron-down" size="sm" decorative /></Button>
      <ScopedPopover className="owned-action-popover" placement="bottom end" offset={4}>
        <Menu aria-label={menuLabel} className="owned-action-menu" disabledKeys={items.filter(item => item.disabled).map(item => item.id)} onAction={key => onAction?.(String(key))}>
          {items.map(item => <MenuItem key={item.id} id={item.id} textValue={item.label} className="owned-action-menu__item">
            {item.icon && <span className="owned-action-menu__icon" aria-hidden="true">{item.icon}</span>}<span className="owned-action-menu__label">{item.label}</span>
          </MenuItem>)}
        </Menu>
      </ScopedPopover>
    </MenuTrigger>
  </div>
}

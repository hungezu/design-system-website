import { watchReturnInterruption, type SearchEntry } from './search-return'

type Activation = { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }
export interface FoundationReturn {
  entry: SearchEntry
  detail: string
  detailKey?: string
  resource: string
  index?: number
  left?: number
  top?: number
  explicit: boolean
}
let pending: FoundationReturn | null = null
export const foundationEntryUrl = (entry: SearchEntry) => entry.pathname + entry.search + entry.hash
const primary = (event: Activation) => !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
export function clearFoundationReturn(origin?: FoundationReturn) { if (!origin || pending === origin) pending = null }
export function foundationOriginForDetail(entry: SearchEntry) {
  return pending && !pending.explicit && pending.entry.account === entry.account && pending.detail === foundationEntryUrl(entry) && (!pending.detailKey || pending.detailKey === entry.key) ? pending : null
}
export function foundationReturnFor(entry: SearchEntry, action: string) {
  return pending && pending.entry.account === entry.account && foundationEntryUrl(pending.entry) === foundationEntryUrl(entry)
    && (pending.explicit || action === 'POP' && pending.entry.key === entry.key) ? pending : null
}
export function visitFoundationEntry(entry: SearchEntry, action: string) {
  if (!pending) return false
  if (foundationReturnFor(entry, action)) return true
  const origin = foundationOriginForDetail(entry)
  if (origin) { origin.detailKey = entry.key; return false }
  clearFoundationReturn()
  return false
}
export function captureFoundationOrigin(entry: SearchEntry, resource: string, index: number, detail: string, event: Activation) {
  if (!primary(event)) return
  pending = { entry, resource, index: index >= 0 ? index : undefined, detail, left: window.scrollX, top: window.scrollY, explicit: false }
}
/** Direct details know an ID, but have no truthful directory index or scroll snapshot. */
export function requestFoundationReturn(entry: SearchEntry, resource: string, parent: string, event: Activation) {
  if (!primary(event)) return
  const origin = foundationOriginForDetail(entry)
  const target = new URL(parent, 'https://foundation.invalid')
  pending = origin ? { ...origin, explicit: true } : { entry: { ...entry, key: '', pathname: target.pathname, search: target.search, hash: target.hash }, detail: foundationEntryUrl(entry), resource, explicit: true }
}
export function watchFoundationReturn(origin: FoundationReturn) { return watchReturnInterruption(() => clearFoundationReturn(origin)) }
export function restoreFoundationReturn(root: HTMLElement, entry: SearchEntry, origin: FoundationReturn, action: string) {
  const frame = requestAnimationFrame(() => {
    if (!root.isConnected || foundationReturnFor(entry, action) !== origin) return
    if (document.querySelector('[role="dialog"],[role="alertdialog"]') || document.activeElement && document.activeElement !== document.body) { clearFoundationReturn(origin); return }
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[data-foundation-resource]'))
    const available = (link: HTMLAnchorElement) => link.getAttribute('aria-disabled') !== 'true'
    const target = links.find(link => link.dataset.foundationResource === origin.resource && available(link))
      ?? (origin.index === undefined ? null : links.slice(origin.index).find(available) ?? links.slice(0, origin.index).reverse().find(available))
      ?? root.querySelector<HTMLElement>('.page-header h1')
    clearFoundationReturn(origin)
    if (target?.tagName === 'H1') target.tabIndex = -1
    target?.focus({ preventScroll: origin.top !== undefined })
    if (origin.top !== undefined && origin.left !== undefined) window.scrollTo({ left: origin.left, top: origin.top, behavior: 'auto' })
  })
  return () => cancelAnimationFrame(frame)
}

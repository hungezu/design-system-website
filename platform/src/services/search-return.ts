export interface SearchEntry {
  account: string
  key: string
  pathname: string
  search: string
  hash: string
  state: unknown
}
export interface SearchReturn {
  entry: SearchEntry
  destination: string
  resource: string
  index: number
  left: number
  top: number
}
let pending: SearchReturn | null = null
const url = (entry: Pick<SearchEntry, 'pathname' | 'search' | 'hash'>) => entry.pathname + entry.search + entry.hash
export function clearSearchReturn(origin?: SearchReturn) { if (!origin || pending === origin) pending = null }
export function searchReturnFor(entry: SearchEntry) {
  return pending && pending.entry.account === entry.account && pending.entry.key === entry.key && url(pending.entry) === url(entry) ? pending : null
}
/** Only a live, same-account result visit can offer a history return from its exact destination. */
export function searchOriginForDestination(account: string, location: Pick<SearchEntry, 'pathname' | 'search' | 'hash'>) {
  return pending && pending.entry.account === account && pending.entry.pathname === '/search' &&
    Boolean(pending.entry.key) && pending.destination.startsWith('/') && !pending.destination.startsWith('//') &&
    pending.destination === url(location) ? pending : null
}
/** Called before the shell's normal pathname scroll reset. */
export function visitSearchEntry(entry: SearchEntry, action: string) {
  if (!pending) return false
  if (action === 'POP' && searchReturnFor(entry)) return true
  if (pending.entry.account !== entry.account || url(entry) !== pending.destination) clearSearchReturn()
  return false
}
export function armSearchReturn(entry: SearchEntry, resource: string, index: number, destination: string, event: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  pending = { entry, resource, index, destination, left: window.scrollX, top: window.scrollY }
}
/** Cancel as soon as a user starts another task while an asynchronous POP is pending. */
export function watchSearchReturn(origin: SearchReturn) {
  const cancel = () => clearSearchReturn(origin)
  return watchReturnInterruption(cancel)
}
/** Shared DOM cancellation only; each page owns its return record and identity. */
export function watchReturnInterruption(cancel: () => void) {
  const focus = () => { if (document.activeElement !== document.body) cancel() }
  document.addEventListener('pointerdown', cancel, true)
  document.addEventListener('keydown', cancel, true)
  document.addEventListener('focusin', focus, true)
  window.addEventListener('wheel', cancel, true)
  const observer = new MutationObserver(() => { if (document.querySelector('[role="dialog"],[role="alertdialog"]')) cancel() })
  observer.observe(document.body, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    document.removeEventListener('pointerdown', cancel, true)
    document.removeEventListener('keydown', cancel, true)
    document.removeEventListener('focusin', focus, true)
    window.removeEventListener('wheel', cancel, true)
  }
}
/** Run only after the matching result episode has committed its visible DOM. */
export function restoreSearchReturn(root: HTMLElement, entry: SearchEntry, origin: SearchReturn) {
  const frame = requestAnimationFrame(() => {
    if (!root.isConnected || searchReturnFor(entry) !== origin) return
    if (document.querySelector('[role="dialog"],[role="alertdialog"]') || (document.activeElement !== document.body && document.activeElement !== null)) { clearSearchReturn(origin); return }
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[data-search-resource]'))
    const available = (link: HTMLAnchorElement) => link.getAttribute('aria-disabled') !== 'true'
    const target = links.find(link => link.dataset.searchResource === origin.resource && available(link))
      ?? links.slice(origin.index).find(available)
      ?? links.slice(0, origin.index).reverse().find(available)
      ?? root.querySelector<HTMLElement>('.page-header h1')
    clearSearchReturn(origin)
    if (target?.tagName === 'H1') target.tabIndex = -1
    target?.focus({ preventScroll: true })
    window.scrollTo({ left: origin.left, top: origin.top, behavior: 'auto' })
  })
  return () => cancelAnimationFrame(frame)
}

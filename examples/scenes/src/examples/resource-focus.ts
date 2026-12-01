export interface ResourceFocusOrigin {
  action?: 'edit' | 'create' | 'heading' | 'detail-edit'
  id: string
  index: number
  trigger: HTMLElement | null
  dialog: HTMLElement | null
  restoreScroll?: () => void
}

export function captureResourceScroll(root: HTMLElement, trigger: HTMLElement) {
  const offsets: { element: HTMLElement; top: number; left: number }[] = []
  for (let element: HTMLElement | null = root; element; element = element.parentElement) {
    offsets.push({ element, top: element.scrollTop, left: element.scrollLeft })
  }
  const table = trigger.closest<HTMLElement>('.ds-table')
  const tableTop = table?.scrollTop ?? 0
  const tableLeft = table?.scrollLeft ?? 0
  return () => {
    const currentTable = table && root.querySelector<HTMLElement>('.ds-table')
    if (currentTable) {
      currentTable.scrollTop = tableTop
      currentTable.scrollLeft = tableLeft
    }
    for (const { element, top, left } of offsets) {
      if (element.scrollTop !== top) element.scrollTop = top
      if (element.scrollLeft !== left) element.scrollLeft = left
    }
  }
}

/** Resolve only against the final visible page, without changing query or page. */
export function focusResourceAction(root: HTMLElement, origin: Pick<ResourceFocusOrigin, 'id' | 'index' | 'action' | 'restoreScroll'>) {
  const actions = origin.action === 'heading' ? [] : Array.from(root.querySelectorAll<HTMLButtonElement>(origin.action === 'detail-edit' ? 'button[data-resource-detail-edit-id]' : origin.action === 'edit' ? 'button[data-resource-edit-id]' : origin.action === 'create' ? 'button[data-resource-create]' : 'button[data-resource-id]'))
  const available = (button: HTMLButtonElement) => !button.disabled && button.getAttribute('aria-disabled') !== 'true'
  const current = actions.find(button => (origin.action === 'detail-edit' ? button.dataset.resourceDetailEditId : origin.action === 'edit' ? button.dataset.resourceEditId : button.dataset.resourceId) === origin.id && available(button))
  const next = actions.slice(origin.index).find(available)
  const previous = actions.slice(0, origin.index).reverse().find(available)
  const target = current ?? next ?? previous ?? root.querySelector<HTMLElement>('[data-resource-list-heading]')
  target?.focus({ preventScroll: Boolean(origin.restoreScroll) })
  origin.restoreScroll?.()
  return target
}

/**
 * R2 lifecycle: wait for actual overlay removal, then settle after React Aria's
 * restore frame. Bulk completion deliberately returns to the list task even
 * when its toolbar trigger survives. Cancellation uses normal overlay restore.
 */
export function restoreResourceTaskFocus(root: HTMLElement, origin: ResourceFocusOrigin, done: () => void) {
  let frame = 0
  let finished = false
  const finish = () => { if (finished) return; finished = true; observer.disconnect(); done() }
  const settle = () => {
    if (finished || origin.dialog?.isConnected) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!root.isConnected || document.querySelector('[role="dialog"],[role="alertdialog"]')) { finish(); return }
      const active = document.activeElement
      // Respect a user's subsequent task, rather than reclaiming their focus.
      if (active instanceof HTMLElement && active !== document.body && active !== origin.trigger && !origin.dialog?.contains(active)) { finish(); return }
      focusResourceAction(root, origin)
      finish()
    })
  }
  const observer = new MutationObserver(settle)
  observer.observe(document.body, { childList: true, subtree: true })
  settle()
  return () => { finished = true; observer.disconnect(); cancelAnimationFrame(frame) }
}

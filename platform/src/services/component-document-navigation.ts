/** Decode only the document fragment; Router owns the route and search string. */
export function readDocumentAnchor(hash: string): string | null {
  if (!hash || hash === '#') return null
  try { return decodeURIComponent(hash.slice(1)) } catch { return null }
}

/** Reveal the actual content before positioning, without introducing Tab stops. */
export function focusDocumentTarget(target: HTMLElement) {
  const parents: HTMLDetailsElement[] = []
  let current: HTMLElement | null = target
  while (current) {
    if (current.tagName === 'DETAILS') parents.unshift(current as HTMLDetailsElement)
    current = current.parentElement
  }
  for (const details of parents) details.open = true
  const focusTarget = target.tagName === 'DETAILS'
    ? target.querySelector<HTMLElement>(':scope > summary') ?? target
    : target
  if (!focusTarget.matches('a[href],button,input,select,textarea,summary,[tabindex]')) focusTarget.tabIndex = -1
  target.scrollIntoView({ block: 'start' })
  focusTarget.focus({ preventScroll: true })
}

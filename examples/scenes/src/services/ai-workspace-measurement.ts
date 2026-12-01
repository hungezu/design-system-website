/** Self-contained so the exact measurement logic can also be emitted in DESIGN.md. */
export function fitAIWorkspaceToViewport(workspace: HTMLElement) {
  let frame = 0
  const measure = () => {
    const viewportBottom = window.visualViewport ? window.visualViewport.offsetTop + window.visualViewport.height : window.innerHeight
    const gap = Number.parseFloat(getComputedStyle(workspace.parentElement ?? workspace).paddingBottom) || 0
    const available = Math.max(0, Math.floor(viewportBottom - Math.max(0, workspace.getBoundingClientRect().top) - gap - 16))
    const height = available + 'px'
    if (workspace.style.getPropertyValue('--scene-available-height') !== height) workspace.style.setProperty('--scene-available-height', height)
  }
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure) }
  const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
  for (let element: HTMLElement | null = workspace; element; element = element.parentElement) observer?.observe(element)
  window.addEventListener('resize', schedule)
  window.visualViewport?.addEventListener('resize', schedule)
  measure()
  return () => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    window.removeEventListener('resize', schedule)
    window.visualViewport?.removeEventListener('resize', schedule)
    workspace.style.removeProperty('--scene-available-height')
  }
}

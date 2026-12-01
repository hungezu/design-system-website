import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Dialog } from 'react-aria-components'
import { DSButton, DSDialog } from "@design-workspace/scene-generation-sample"
import { ScopedPopover } from '../design-system/theme/PreviewScope'
import './experience-settings.css'

/** Optional demonstration chrome. Business data, permissions and state remain in the host. */
export function ExperienceSettings({ children }: { children: ReactNode }) {
  const anchor = useRef<HTMLSpanElement>(null)
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState({ right: 16, bottom: 16, compact: false, height: 480, flow: true })
  useLayoutEffect(() => {
    const update = () => {
      const scope = anchor.current?.closest<HTMLElement>('.project-application-shell__workspace') ?? anchor.current?.closest<HTMLElement>('[data-experience-scope]')
      const bounds = scope?.getBoundingClientRect()
      // Natural-height embedded/business scopes reserve an actual row, not an overlay.
      const standalone = anchor.current?.closest<HTMLElement>('.project-application-shell')?.dataset.mode === 'standalone' && Boolean(scope && scope.scrollHeight <= scope.clientHeight + 1)
      const right = Math.max(16, window.innerWidth - Math.min(bounds?.right ?? window.innerWidth, window.innerWidth) + 16)
      let bottom = Math.max(16, window.innerHeight - Math.min(bounds?.bottom ?? window.innerHeight, window.innerHeight) + 16)
      const button = anchor.current?.querySelector('button')
      const width = button?.getBoundingClientRect().width || 104
      const height = button?.getBoundingClientRect().height || 32
      // Text and table information is as protected as an interactive control.
      const controls = Array.from((scope ?? document.body).querySelectorAll<HTMLElement>('*'))
        .filter(el => el.matches('button,input,select,textarea,table,[role="table"],[role="grid"],[role="button"],[contenteditable="true"]') || Array.from(el.childNodes).some(node=>node.nodeType===Node.TEXT_NODE&&Boolean(node.textContent?.trim())))
        .filter(el => !anchor.current?.contains(el) && !el.closest('[data-experience-panel]') && el.getClientRects().length)
      let clear = false
      for (let i = 0; i < 20; i++) {
        const candidate = { left: window.innerWidth - right - width, right: window.innerWidth - right, top: window.innerHeight - bottom - height, bottom: window.innerHeight - bottom }
        if (!standalone || !bounds || candidate.left < Math.max(0,bounds.left)+16 || candidate.top < Math.max(0,bounds.top)+16 || candidate.bottom > Math.min(window.innerHeight,bounds.bottom)-16) break
        const hit = controls.map(el => el.getBoundingClientRect()).find(r => r.left < candidate.right && r.right > candidate.left && r.top < candidate.bottom && r.bottom > candidate.top)
        if (!hit) { clear = true; break }
        bottom = window.innerHeight - hit.top + 16
      }
      const flow = !clear
      const heightAvailable = Math.max(80, (flow ? button?.getBoundingClientRect().top ?? 80 : window.innerHeight-bottom-height)-32)
      setPosition({ right, bottom, compact: window.innerWidth < 380 || heightAvailable < 220, height: Math.min(480, heightAvailable), flow })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(document.documentElement)
    const scope = anchor.current?.closest<HTMLElement>('.project-application-shell__workspace') ?? anchor.current?.closest<HTMLElement>('[data-experience-scope]')
    if (scope) observer.observe(scope)
    const businessScope = anchor.current?.closest<HTMLElement>('[data-experience-scope]')
    if (businessScope && businessScope !== scope) observer.observe(businessScope)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => { observer.disconnect(); window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true) }
  }, [])
  const changeOpen = useCallback((next: boolean) => {
    setOpen(next)
    if (!next) requestAnimationFrame(() => anchor.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }))
  }, [])
  useEffect(() => {
    if (!open || position.compact) return
    const dismiss = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Node && !anchor.current?.contains(target) && !document.getElementById(panelId)?.contains(target)) changeOpen(false)
    }
    document.addEventListener('pointerdown', dismiss, true)
    return () => document.removeEventListener('pointerdown', dismiss, true)
  }, [open, position.compact, panelId, changeOpen])
  useEffect(()=>{
    if(!open||position.compact)return
    const frame=requestAnimationFrame(()=>document.getElementById(panelId)?.querySelector<HTMLButtonElement>('button')?.focus({preventScroll:true}))
    return()=>cancelAnimationFrame(frame)
  },[open,position.compact,panelId])
  const content = <>{!position.compact&&<header className="experience-settings__header"><strong>体验设置</strong><DSButton variant="tertiary" aria-label="关闭体验设置" onClick={() => changeOpen(false)}>关闭</DSButton></header>}<div className="experience-settings__body"><p>仅调整本地演示，不改变真实权限或业务数据。</p>{children}</div></>
  return <>
    <span ref={anchor} className="experience-settings__anchor" data-dock={position.flow?'flow':'floating'} style={position.flow?undefined:{ right: position.right, bottom: position.bottom }}><DSButton variant="secondary" aria-label="体验设置" aria-haspopup="dialog" aria-expanded={open} aria-controls={open?panelId:undefined} onClick={() => changeOpen(!open)}>体验设置</DSButton></span>
    {!position.compact && <ScopedPopover triggerRef={anchor} isOpen={open} onOpenChange={changeOpen} isNonModal placement="top end" offset={8} className="experience-settings__popover" style={{ maxHeight: position.height }}><Dialog id={panelId} aria-label="体验设置" data-experience-panel className="experience-settings__dialog">{content}</Dialog></ScopedPopover>}
    {position.compact && <DSDialog open={open} onOpenChange={changeOpen} title="体验设置"><div data-experience-panel className="experience-settings__dialog">{content}</div></DSDialog>}
  </>
}

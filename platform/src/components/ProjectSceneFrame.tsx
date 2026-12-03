import {AppThemeScope} from '../design-system/theme/AppThemeScope'
import {resolveProjectPageShell} from '../services/project-page-layout'
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DSButton, DSNumberField } from '../runtime'
import { useUnsavedChanges } from '../examples/useUnsavedChanges'
import { useCanEditProjectLayout } from '../pages/ProjectLayoutEditor'
import { api, ApiError } from '../services/workspace-api'
import { parseProjectLayoutDraft, resolveSceneShell, type ProjectLayoutDraft, type ProjectShell } from '../services/project-layout'
import { templateChoice } from '../services/template-selection'
import { pageScenarios } from '../data/task-content'
import './ProjectSceneFrame.css'
import {ProjectApplicationShell} from '../examples/ProjectApplicationShell'
import {projectPreviewNavigation} from './ProjectPreviewNavigation'
import type {CapturedProjectShell} from '../services/project-application-shell'

const shellFields = [
  ['headerHeight', '顶栏高度', 32, 128],
  ['sidebarWidth', '侧栏宽度', 0, 400],
  ['frameGap', '工作区边距', 0, 48],
] as const

interface Props {
  blocked?:boolean
  onEditingChange?:(editing:boolean)=>void
  projectShell?:CapturedProjectShell
  projectId: string
  projectName: string
  pageId?:string
  sceneId: string
  title: string
  version: string
  layout?: ProjectLayoutDraft
  onSaved: () => void
  canNavigate: () => boolean
  availableScenes: readonly string[]
  children: ReactNode
  toolbar?: ReactNode
}

export function ProjectSceneFrame(props: Props) {
  return props.layout ? <SceneFrame key={props.projectId + '/' + props.version + '/' + props.sceneId + '/' + props.pageId}
    {...props} layout={props.layout} /> : <>{props.toolbar}{props.children}</>
}

function SceneFrame({blocked=false,onEditingChange,projectShell,pageId, projectId, projectName, sceneId, title, version, layout, onSaved, canNavigate, availableScenes, children, toolbar }: Props & { layout: ProjectLayoutDraft }) {
  const location = useLocation()
  const editable = useCanEditProjectLayout(projectId, version)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [previewFrame, setPreviewFrame] = useState(false)
  const [base, setBase] = useState(layout)
  const targetId = pageId ?? sceneId
  const savedOverrides = (draft: ProjectLayoutDraft) => draft.layouts.pages.find(page => page.id === targetId)?.shell ?? {}
  const [overrides, setOverrides] = useState<Partial<ProjectShell>>(() => savedOverrides(layout))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const [notice, setNotice] = useState('')
  const [corrections, setCorrections] = useState<Partial<Record<keyof ProjectShell,string>>>({})
  const trigger = useRef<HTMLSpanElement>(null)
  const editor = useRef<HTMLElement>(null)
  const focusAfterUpdate = useRef<'trigger' | 'field' | null>(null)
  const pending = useRef<AbortController | null>(null)
  const editorId = useId()
  const equal = (a: Partial<ProjectShell>, b: Partial<ProjectShell>) => shellFields.every(([key]) => Object.is(a[key], b[key]))
  const hasOverride = Object.keys(savedOverrides(layout)).length > 0
  const dirty = editing && !equal(overrides, savedOverrides(base))
  const releaseGuard = useUnsavedChanges(dirty)
  useLayoutEffect(() => {
    if (!focusAfterUpdate.current || saving || !editable || blocked) return
    const target = focusAfterUpdate.current === 'trigger'
      ? trigger.current?.querySelector<HTMLButtonElement>('button')
      : editor.current?.querySelector<HTMLInputElement>('[data-shell-field="headerHeight"] input:not([type="hidden"])')
    if (target && target.isConnected && !target.disabled) { target.focus(); focusAfterUpdate.current = null }
  }, [saving, editable, blocked, open, overrides])
  useEffect(() => { onEditingChange?.(open || dirty || saving); return () => onEditingChange?.(false) }, [open, dirty, saving, onEditingChange])
  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    if (!editing || !dirty) { setBase(layout); setOverrides(savedOverrides(layout)) }
    else if (layout.revision !== base.revision) {
      setConflict(true); setError('外框配置已更新，本次修改仍保留。请取消后重新打开，读取最新配置。')
    }
  }, [layout, editing, dirty, base.revision])
  const inheritedShell = pageId ? resolveSceneShell(base.layouts, sceneId) : base.layouts.shell
  const values = { ...inheritedShell, ...overrides }
  const savedShell = resolveProjectPageShell(layout.layouts, sceneId, pageId)
  // Empty/invalid input remains editable but must never become NaN CSS geometry.
  const effective = open ? Object.fromEntries(shellFields.map(([key, , min, max]) => [key,
    Number.isInteger(values[key]) && values[key] >= min && values[key] <= max ? values[key] : savedShell[key],
  ])) as ProjectShell : savedShell
  const scope = pageId ? '本页外框' : '共享场景外框'
  const adjustLabel = pageId ? '调整本页外框' : '调整共享场景外框'
  const continueLabel = pageId ? '继续本页外框调整 · 未保存' : '继续场景外框调整 · 未保存'
  const collapseLabel = pageId ? '收起本页外框调整' : '收起场景外框调整'
  const targetName = layout.layouts.pages.find(page => page.id === targetId)?.name ?? title
  const inheritsScene = Boolean(pageId && Object.keys(base.layouts.pages.find(page => page.id === sceneId)?.shell ?? {}).length)
  const currentOverride = open ? Object.keys(overrides).length > 0 : hasOverride
  const source = (open && dirty ? '预览：' : '') + (currentOverride ? (pageId ? '本页独立外框' : '场景共享外框') : (inheritsScene ? '沿用场景外框' : '沿用项目外框'))
  function close() {
    if (saving) return
    releaseGuard(); setEditing(false); setOpen(false); setPreviewFrame(false); setError(''); setConflict(false)
    requestAnimationFrame(() => trigger.current?.querySelector('button')?.focus())
  }
  function begin() {
    setBase(layout); setOverrides(savedOverrides(layout)); setCorrections({}); setError(''); setConflict(false); setNotice('')
    setPreviewFrame(true); setEditing(true); setOpen(true)
  }
  const sceneQuery = new URLSearchParams(location.search)
  for (const field of ['variant', 'node', 'page', 'layoutVariant', 'scenario','pageId','structure']) sceneQuery.delete(field)
  sceneQuery.set('version', version)
  const navigation = <nav aria-label="切换页面场景">{pageScenarios.filter(scene => availableScenes.includes(scene.template)).map(scene =>
    <Link key={scene.template} to={scene.template === sceneId ? location.pathname + location.search + location.hash : `/projects/${projectId}/templates/${scene.template}?${sceneQuery}${location.hash}`}
      state={location.state} aria-current={scene.template === sceneId ? 'page' : undefined}
      onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && (scene.template === sceneId || !canNavigate())) event.preventDefault() }}>
      {scene.name}
    </Link>)}</nav>

  async function save() {
    if (!editable || !dirty || saving || conflict) return
    const invalid = shellFields.find(([key, , min, max]) => !Number.isInteger(values[key]) || values[key] < min || values[key] > max)
    if (invalid) { setError(invalid[1] + '须为 ' + invalid[2] + '–' + invalid[3] + ' 的整数。'); return }
    const controller = new AbortController(); pending.current = controller
    setSaving(true); setError('')
    try {
      const existing = base.layouts.pages.find(page => page.id === targetId)
      const pages = base.layouts.pages.filter(page => page.id !== targetId)
      if (Object.keys(overrides).length) pages.push({ ...existing, id: targetId, name: existing?.name ?? title, variants: existing?.variants ?? [], shell: overrides })
      else if (existing && (existing.variants.length || !templateChoice(targetId))) {
        const { shell: _shell, ...page } = existing; pages.push(page)
      }
      const result = parseProjectLayoutDraft(await api('/projects/' + encodeURIComponent(projectId) + '/layouts', {
        method: 'PUT', body: { revision: base.revision, layouts: { ...base.layouts, pages } }, signal: controller.signal,
      }))
      if (controller.signal.aborted) return
      releaseGuard(); setEditing(false); setBase(result); setOverrides(savedOverrides(result)); setOpen(false); setPreviewFrame(false)
      focusAfterUpdate.current = 'trigger'
      setNotice(scope + '已保存。'); onSaved()
    } catch (reason) {
      if (controller.signal.aborted) return
      setError(reason instanceof Error ? reason.message : '外框保存失败，请重试。')
      setConflict(reason instanceof ApiError && reason.status === 409)
    } finally { if (!controller.signal.aborted) setSaving(false) }
  }

  return <div className="project-scene-frame" data-layout-unsaved={dirty || undefined} style={{'--scene-content-inset':effective.frameGap+'px'} as CSSProperties}>
    <AppThemeScope><div className="project-scene-frame__tools">
      {toolbar}
      <span>{source}</span>
      {(editable || editing) && <span ref={trigger}><DSButton size="sm" variant="tertiary" disabled={saving||blocked||!editable} title={blocked?'请先保存或取消页面布局调整':undefined} aria-expanded={open} aria-controls={editorId} onClick={() => {
        if (!open) { if (editing) { setOpen(true); setPreviewFrame(true) } else begin() }
        else { setOpen(false); requestAnimationFrame(() => trigger.current?.querySelector('button')?.focus()) }
      }}>{open ? collapseLabel : dirty ? continueLabel : adjustLabel}</DSButton></span>}
    </div></AppThemeScope>
    {notice && <p role="status">{notice}</p>}
    <div className="project-scene-frame__workspace" data-editing={open || undefined}>
    {open && <section ref={editor} id={editorId} className="project-scene-frame__editor" aria-labelledby={editorId + '-title'}>
      <AppThemeScope><header className="project-scene-frame__editor-heading"><div><h3 id={editorId + '-title'}>{scope}</h3><p>{targetName}{pageId ? ' · 全部视图' : ' · 影响沿用此场景的页面'}</p></div>
        <DSButton size="sm" variant="tertiary" type="button" disabled={saving} aria-pressed={previewFrame} onClick={() => setPreviewFrame(value => !value)}>{previewFrame ? '仅看页面内容' : '显示完整外框'}</DSButton>
      </header>
      <form aria-label={scope} onSubmit={event => { event.preventDefault(); void save() }}>
        <div className="project-scene-frame__fields">{shellFields.map(([key, label, min, max]) =>
          <div key={key} data-shell-field={key} onFocusCapture={() => setCorrections(current => current[key] ? {...current,[key]:undefined} : current)} onBlurCapture={event => {
            if (!(event.target instanceof HTMLInputElement) || !event.target.value.trim()) return
            const raw = Number(event.target.value.replaceAll(',', ''))
            if (Number.isFinite(raw) && (raw < min || raw > max)) setCorrections(current => ({...current,[key]:'已按范围调整为 ' + Math.min(max,Math.max(min,raw)) + ' px'}))
          }}><DSNumberField name={key} label={label + '（px）'} value={values[key]} minValue={min} maxValue={max} step={1} isRequired
            description={(overrides[key] === undefined ? '继承值：' : '独立设置 · 继承值：') + inheritedShell[key] + ' px · ' + min + '–' + max + ' px' + (key === 'sidebarWidth' ? '，0 隐藏侧栏' : '') + (corrections[key] ? ' · ' + corrections[key] : '')}
            errorMessage={'请输入 ' + min + '–' + max + ' 的整数。'} validate={value => Number.isInteger(value) && value >= min && value <= max ? null : '请输入 ' + min + '–' + max + ' 的整数。'}
            isDisabled={saving||!editable} onChange={value => { if (!conflict) setError(''); setOverrides(current => {
              const next = { ...current }; if (value === inheritedShell[key]) delete next[key]; else next[key] = value; return next
            }) }} /></div>)}</div>
        <span className="visually-hidden" role="status">{Object.values(corrections).filter(Boolean).join('；')}</span>
        <footer className="project-scene-frame__actions"><span role="status">{dirty ? Object.keys(overrides).length === 0 && hasOverride ? '恢复继承待保存' : '有未保存修改' : '使用已保存外框'}</span>
          <DSButton type="button" variant="tertiary" disabled={saving || !editable || !Object.keys(overrides).length} onClick={() => { focusAfterUpdate.current = 'field'; setOverrides({}); if (!conflict) setError('') }}>恢复继承</DSButton>
          <DSButton type="button" variant="secondary" disabled={saving} onClick={close}>取消调整</DSButton>
          <DSButton type="submit" variant="primary" disabled={!editable || !dirty || conflict} loading={saving}>{pageId ? '保存本页外框' : '保存场景外框'}</DSButton>
        </footer>
      </form>
      {error && <p role="alert">{error}</p>}</AppThemeScope>
    </section>}
    {projectShell?<div className="project-scene-frame__surface" style={{'--project-shell-available-height':'min(740px,80dvh)'} as CSSProperties}><ProjectApplicationShell config={projectShell} geometry={effective} mode={open&&previewFrame?'standalone':'embedded'} landmark={false} {...projectPreviewNavigation(projectShell,`${projectName} · ${title}`,pageId)}>{children}</ProjectApplicationShell></div>:<div className="project-scene-frame__preview project-scene-frame__surface" data-frame-preview={open && previewFrame} style={{
      '--scene-frame-header': effective.headerHeight + 'px', '--scene-frame-sidebar': effective.sidebarWidth + 'px',
      '--scene-frame-gap': effective.frameGap + 'px',
    } as CSSProperties}>
      {open && previewFrame && <div className="project-scene-frame__header"><Link to={`/projects/${projectId}?version=${version}`}>{projectName}</Link>{effective.sidebarWidth === 0 && navigation}</div>}
      <div className="project-scene-frame__body" data-sidebar={open && previewFrame && effective.sidebarWidth > 0}>
        {open && previewFrame && effective.sidebarWidth > 0 && <aside className="project-scene-frame__sidebar">{navigation}</aside>}
        <div className="project-scene-frame__content">{children}</div>
      </div>
    </div>}
    </div>
  </div>
}



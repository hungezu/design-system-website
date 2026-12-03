import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { AppSelect, type AppSelectProps } from '../components/AppSelect'
import { ProjectLayoutPreview } from '../components/ProjectLayoutPreview'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { useUnsavedChanges } from '../examples/useUnsavedChanges'
import { DSAlert, DSButton } from '../runtime'
import { isStaticDemo } from '../services/environment'
import {
  defaultProjectLayouts, parseProjectLayoutDraft, parseProjectLayouts, PROJECT_LAYOUT_LIMITS, supportsProjectListLayout, resolveSceneShell,
  type ProjectLayoutDraft, type ProjectLayouts, type ProjectLayoutPage, type ProjectLayoutVariant,
} from '../services/project-layout'
import { useFrozenTheme } from '../services/use-frozen-theme'
import { ApiError, api } from '../services/workspace-api'
import './ProjectLayoutEditor.css'

const shellFields = [
  ['headerHeight', '顶栏高度'],
  ['sidebarWidth', '侧栏宽度'],
  ['frameGap', '工作区边距'],
] as const

// Explicit manual edit baseline from existing neutral material roles. Never an
// inferred project reference or a saved configuration until the user submits.
const manualAppearance = {
  canvas:'#F2F3F5', frameBackground:'rgba(255, 255, 255, 1)', frameBorder:'#FFFFFF',
  frameRadius:4, framePadding:16, workspaceBackground:'#FFFFFF', workspaceRadius:4, topGap:0,
  revision:'manual-project-shell/1',
  sourceSha256:'sha256:fa483ba514ad7a386e71c87963df503af37cb916fe29ff7660690619700170fb',
}

function LayoutSelect({ label, ...props }: Omit<AppSelectProps, 'aria-label'> & { label: string }) {
  return <div className="layout-editor__field">
    <span aria-hidden="true">{label}</span>
    <AppSelect {...props} aria-label={label} />
  </div>
}

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

interface LayoutEditorProps {
  pageId?: string
  variantId?: string | null
  pageEditorOpen?: boolean
  onSaved?: (variantId: string) => void
  onPreviewChange?: (state: ProjectLayoutPreviewState) => void
  workspace?: boolean
}

/** Local view projection only. Saving and revision ownership stay in LayoutSession. */
export interface ProjectLayoutPreviewState {
  draft: ProjectLayoutDraft | null
  dirty: boolean
  invalid: boolean
}

export function useCanEditProjectLayout(projectId: string, version: string) {
  const { projectRole, projectReadState, visibleProjectIds } = useAccess()
  const role = projectRole(projectId)
  return version === 'draft' && !isStaticDemo && (projectReadState ?? 'ready') === 'ready' &&
    visibleProjectIds.includes(projectId) && (role === 'editor' || role === 'project-admin')
}

export function ProjectShellConfiguration() {
  const { hash } = useLocation()
  const [open, setOpen] = useState(hash === '#project-shell')
  const [visited, setVisited] = useState(open)
  useEffect(() => {
    if (hash === '#project-shell') { setOpen(true); setVisited(true) }
  }, [hash])
  return <details className="project-shell-configuration" open={open} onToggle={event => {
    setOpen(event.currentTarget.open)
    if (event.currentTarget.open) setVisited(true)
  }}>
    <summary>项目外框</summary>
    {visited && <ProjectLayoutEditor />}
  </details>
}

export function ProjectLayoutEditor(props: LayoutEditorProps) {
  const { project } = useProject()
  const { user } = useAccess()
  const [params] = useSearchParams()
  const version = params.get('version') ?? 'draft'
  return <LayoutSession key={`${user.id}:${project.id}:${version}:${props.pageId ?? ''}:${props.variantId ?? ''}`} version={version} {...props} />
}

function LayoutSession({ version, pageId, variantId, pageEditorOpen, onSaved, onPreviewChange, workspace }: LayoutEditorProps & { version: string }) {
  const { project, release, loadReleaseAsset } = useProject()
  const location = useLocation()
  const heading = useRef<HTMLElement>(null)
  const pageEditor = useRef<HTMLDivElement>(null)
  const historical = version !== 'draft'
  const editable = useCanEditProjectLayout(project.id, version)
  const projectPath = `/projects/${encodeURIComponent(project.id)}`
  const path = projectPath + '/layouts'
  const frozenMatches = historical && release?.projectId === project.releaseProjectId && release.version === version
  const frozenLoader = frozenMatches ? loadReleaseAsset : null
  const draftSearch = new URLSearchParams(location.search)
  draftSearch.set('version', 'draft')

  const [saved, setSaved] = useState<ProjectLayoutDraft | null>(null)
  const [draft, setDraft] = useState<ProjectLayouts | null>(null)
  const [reading, setReading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [conflict, setConflict] = useState(false)
  const request = useRef<AbortController | null>(null)
  const dirty = editable && !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved.layouts)
  useEffect(() => {
    if (!onPreviewChange) return
    if (!draft || !saved) { onPreviewChange({ draft: null, dirty: false, invalid: false }); return }
    try {
      onPreviewChange({ draft: { revision: saved.revision, layouts: parseProjectLayouts(draft) }, dirty, invalid: false })
    } catch {
      onPreviewChange({ draft: null, dirty, invalid: true })
    }
  }, [draft, saved, dirty, onPreviewChange])
  const releaseUnsavedGuard = useUnsavedChanges(dirty)
  const frozenTheme = useFrozenTheme(frozenMatches && !!pageId)
  const previewVars = frozenTheme.style

  const read = useCallback(async () => {
    if (historical && !frozenLoader) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setReading(true)
    setError('')
    setNotice('')
    try {
      let response: ProjectLayoutDraft | null
      if (frozenLoader) {
        const asset = await frozenLoader<{ projectLayout?: unknown }>('layout.json')
        if (!asset || typeof asset !== 'object') throw new Error('冻结布局文件格式不正确。')
        response = asset.projectLayout === undefined ? null : parseProjectLayoutDraft(asset.projectLayout)
      } else if (isStaticDemo) {
        response = { revision: 0, layouts: defaultProjectLayouts(project.id) }
      } else {
        response = parseProjectLayoutDraft(await api<unknown>(path, { signal: controller.signal }))
      }
      if (controller.signal.aborted) return
      setSaved(response)
      setDraft(response?.layouts ?? null)
      setConflict(false)
      setMissing(response === null)
    } catch (failure) {
      if (!controller.signal.aborted) setError(message(failure, '读取布局失败，请重试。'))
    } finally {
      if (!controller.signal.aborted) setReading(false)
    }
  }, [historical, frozenLoader, path, project.id])

  useEffect(() => {
    void read()
    return () => request.current?.abort()
  }, [read])

  useEffect(() => {
    if (!pageId && location.hash === '#project-shell') heading.current?.scrollIntoView?.()
  }, [location.hash, pageId])

  const page = pageId ? draft?.pages.find(item => item.id === pageId) : undefined
  const variant = variantId != null ? page?.variants.find(item => item.id === variantId) : page?.variants[0]
  const editingPage = Boolean(pageEditorOpen && editable && variant)
  useEffect(() => {
    if (editingPage) pageEditor.current?.focus()
  }, [editingPage])
  const mappedPages = draft?.pages.filter(item => supportsProjectListLayout(draft, item.id))
  const pagePreviewHref = (id: string, chosen?: string) => {
    const query = new URLSearchParams({ version, page: id })
    if (chosen) query.set('layoutVariant', chosen)
    return `${projectPath}/templates/template-list?${query}`
  }
  const working = reading || saving

  function changeLayouts(update: (current: ProjectLayouts) => ProjectLayouts) {
    if (!editable || working) return
    setDraft(current => current ? update(current) : current)
    setNotice('')
    if (!conflict) setError('')
  }

  function changePage(update: (current: ProjectLayoutPage) => ProjectLayoutPage) {
    if (!page) return
    changeLayouts(current => ({
      ...current, pages: current.pages.map(item => item.id === page.id ? update(item) : item),
    }))
  }

  function changeVariant(update: Partial<ProjectLayoutVariant>) {
    if (!variant) return
    changePage(current => ({
      ...current, variants: current.variants.map(item => item.id === variant.id ? { ...item, ...update } : item),
    }))
  }

  async function save() {
    if (!editable || working || !dirty || conflict || !saved || !draft) return
    setError('')
    setNotice('')
    let layouts: ProjectLayouts
    try {
      layouts = parseProjectLayouts(draft)
    } catch (failure) {
      setError(message(failure, '请检查布局字段。'))
      return
    }
    const controller = new AbortController()
    request.current = controller
    setSaving(true)
    try {
      const response = parseProjectLayoutDraft(await api<unknown>(path, {
        method: 'PUT', body: { layouts, revision: saved.revision }, signal: controller.signal,
      }))
      window.dispatchEvent(new CustomEvent('project-layout-saved',{detail:{projectId:project.id,version}}))
      if (controller.signal.aborted) return
      releaseUnsavedGuard()
      setSaved(response)
      setDraft(response.layouts)
      setNotice('布局已保存到项目草稿。')
      if (variant) onSaved?.(variant.id)
    } catch (failure) {
      if (controller.signal.aborted) return
      if (failure instanceof ApiError && failure.status === 409) {
        setConflict(true)
        setError('此项目的布局草稿已更新。本次修改仍保留，重新读取后可按最新版本编辑。')
      } else {
        setError(failure instanceof TypeError ? '暂时无法连接服务器。未保存的更改仍保留，请检查网络后重试。' : failure instanceof ApiError ? failure.message : '保存未完成。未保存的更改仍保留，请重试。')
      }
    } finally {
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  function reload() {
    if (dirty && !window.confirm('重新读取将放弃本次未保存的布局修改，确定继续吗？')) return
    void read()
  }

  const versionLabel = historical ? `v${version} · 冻结版` : isStaticDemo ? '公开演示' : '当前草稿'
  const writableMessage = !editable && !historical && !isStaticDemo ? '你可以查阅布局。编辑需要项目编辑权限。' : null

  return <section ref={heading} id={pageId ? undefined : 'project-shell'} className="project-layout-editor" data-layout-unsaved={dirty || undefined}>
    {!pageId && !workspace && <header className="layout-editor__header">
      <div>
        <h2>项目外框</h2>
        <p className="layout-editor__scope">{workspace ? saved && `布局修订 ${saved.revision}` : <>{project.name} · {versionLabel}{saved && ` · 布局修订 ${saved.revision}`}</>}</p>
        <p>顶栏、侧栏和工作区边距适用于读取项目布局的页面预览与交付。</p>
      </div>
      {historical && <Link className="secondary-action" to={`${projectPath}/foundations/theme?${draftSearch}#project-shell`} state={location.state}>查看当前草稿</Link>}
    </header>}
    {writableMessage && <p className="layout-editor__notice">{writableMessage}</p>}
    {reading && <p role="status">正在读取页面布局…</p>}
    {error && <DSAlert tone="error" title={dirty ? pageId ? '页面布局保存失败' : '外框保存失败' : '布局暂不可用'}>
      <p>{error}</p>
      {dirty && !conflict && <DSButton variant="secondary" disabled={working} onClick={() => void save()}>重试保存</DSButton>}
      {(conflict || !draft) && <DSButton disabled={working} onClick={reload}>重新读取布局</DSButton>}
    </DSAlert>}
    {missing && !reading && <p className="layout-editor__notice">此冻结版本未记录项目页面布局。</p>}
    {draft && <>
        {page && page.variants.length > 1 && <nav className="layout-editor__row-actions" aria-label="预览布局变体">
          {page.variants.map(item => <Link key={item.id} to={pagePreviewHref(page.id, item.id)} state={location.state}
            aria-current={variant?.id === item.id ? 'page' : undefined}>{item.name}</Link>)}
        </nav>}
        {historical && pageId ? (
          page && variant && previewVars ? <PreviewScope vars={previewVars as CSSProperties}>
            <ProjectLayoutPreview shell={resolveSceneShell(draft, page.id)} variant={variant} pageName={page.name} />
          </PreviewScope> : <p role={frozenTheme.loading ? 'status' : 'alert'}>{frozenTheme.loading ? '正在读取冻结主题…' : frozenTheme.error || '此冻结版本未记录所选页面或布局变体。'}</p>
        ) : <form className="layout-editor__fields" onSubmit={event => { event.preventDefault(); void save() }}>
          <div className={workspace ? 'layout-editor__scroll' : undefined}>
          {workspace && <details className="layout-editor__help"><summary>配置说明{saved && ` · 修订 ${saved.revision}`}</summary><p>顶栏、侧栏和工作区边距适用于读取项目布局的页面预览与交付。</p></details>}
          {!pageId && <fieldset className="layout-editor__panel" disabled={!editable || working}>
            <legend>通用尺寸</legend>
            <div className="layout-editor__grid layout-editor__grid--shell">
              {shellFields.map(([field, label]) => {
                const [min, max] = PROJECT_LAYOUT_LIMITS[field]
                return <label key={field} className="layout-editor__field">
                  <span>{label}（px）</span>
                  <input required type="number" min={min} max={max} step={1} value={Number.isNaN(draft.shell[field]) ? '' : draft.shell[field]}
                    onChange={event => {
                      const value = event.currentTarget.valueAsNumber
                      changeLayouts(current => ({ ...current, shell: { ...current.shell, [field]: value } }))
                    }} />
                </label>
              })}
            </div>
          </fieldset>}
          {editable && !pageId && !draft.appearance && <div>
            <DSButton type="button" variant="secondary" disabled={working} onClick={() => changeLayouts(current => ({...current,appearance:{...manualAppearance}}))}>自定义外框</DSButton>
          </div>}
          {editable && !pageId && draft.appearance && <fieldset className="layout-editor__panel" disabled={working}>
            <legend>项目外框材料</legend>
            {!saved?.layouts.appearance && <div className="layout-editor__row-actions"><span className="layout-editor__muted">手动设置 · 尚未保存</span><DSButton type="button" size="sm" variant="tertiary" onClick={() => changeLayouts(current => { const {appearance:_appearance,...rest}=current;return rest })}>取消自定义</DSButton></div>}
            <div className="layout-editor__grid">
              {(['canvas'] as const).map((key,index)=><label key={key} className="layout-editor__field"><span>{['项目画布'][index]}</span><input type="color" value={draft.appearance![key]} onChange={event=>{const value=event.currentTarget.value;changeLayouts(current=>({...current,appearance:{...current.appearance!,[key]:value}}))}}/></label>)}
              <label className="layout-editor__field"><span>玻璃背景透明度</span><input type="number" min="0" max="1" step="0.01" value={Number(draft.appearance.frameBackground.match(/,\s*([\d.]+)\s*\)$/)?.[1]??1)} onChange={event=>{const value=event.currentTarget.valueAsNumber;changeLayouts(current=>({...current,appearance:{...current.appearance!,frameBackground:`rgba(255, 255, 255, ${value})`}}))}}/></label>
              {(['frameRadius','framePadding','workspaceRadius','topGap'] as const).map((key,index)=><label key={key} className="layout-editor__field"><span>{['外框圆角','外框留白','内容区圆角','工作区上距'][index]}（px）</span><input type="number" min="0" max="48" step="1" value={draft.appearance![key]} onChange={event=>{const value=event.currentTarget.valueAsNumber;changeLayouts(current=>({...current,appearance:{...current.appearance!,[key]:value}}))}}/></label>)}
            </div>
          </fieldset>}
          {editable && page && variant && <div ref={pageEditor} id="project-page-layout-fields" tabIndex={-1}
            className="layout-editor__panel layout-editor__pages" hidden={!pageEditorOpen}>
              <p className="layout-editor__muted">此页面沿用项目外框。这里的变更只应用于当前页面的选定布局。</p>
              <fieldset className="layout-editor__variant" disabled={!editable || working}>
                <legend className="sr-only">布局参数</legend>
                <div className="layout-editor__grid">
                  <LayoutSelect label="展示方式" value={variant.view} disabled={!editable || working} onChange={event => {
                    const view = event.target.value as ProjectLayoutVariant['view']
                    changeVariant(view === 'cards' ? { view, scrollRegion: variant.scrollRegion === 'table' ? 'results' : variant.scrollRegion, fixedActionColumn: false } : { view })
                  }}>
                    <option value="table">表格</option><option value="cards">卡片</option>
                  </LayoutSelect>
                  <LayoutSelect label="滚动范围" value={variant.scrollRegion} disabled={!editable || working} onChange={event => {
                    const scrollRegion = event.target.value as ProjectLayoutVariant['scrollRegion']
                    changeVariant(scrollRegion === 'table' ? { scrollRegion, filterPlacement: 'fixed', paginationPlacement: 'fixed' } : { scrollRegion })
                  }}>
                    <option value="results">仅结果区</option>{variant.view === 'table' && <option value="table">仅表格</option>}<option value="workspace">整个工作区</option>
                  </LayoutSelect>
                  {variant.scrollRegion !== 'table' && <><LayoutSelect label="筛选区" value={variant.filterPlacement} disabled={!editable || working}
                    onChange={event => changeVariant({ filterPlacement: event.target.value as ProjectLayoutVariant['filterPlacement'] })}>
                    <option value="fixed">固定在顶部</option><option value="flow">随内容滚动</option>
                  </LayoutSelect>
                  <LayoutSelect label="分页区" value={variant.paginationPlacement} disabled={!editable || working}
                    onChange={event => changeVariant({ paginationPlacement: event.target.value as ProjectLayoutVariant['paginationPlacement'] })}>
                    <option value="fixed">固定在底部</option><option value="flow">随内容滚动</option>
                  </LayoutSelect></>}
                </div>
                {variant.scrollRegion === 'table' && <p className="layout-editor__muted">仅表格滚动时，筛选与分页固定在表格外。</p>}
                {variant.view === 'table' && <label className="layout-editor__checkbox">
                  <input type="checkbox" checked={variant.fixedActionColumn} onChange={event => changeVariant({ fixedActionColumn: event.currentTarget.checked })} />
                  固定右侧操作列
                </label>}
              </fieldset>
              <p className="layout-editor__id">页面标识 <code>{page.id}</code> · 变体标识 <code>{variant.id}</code></p>
              <div className="layout-editor__save" aria-busy={working}>
                <span role="status">{saving ? '正在保存布局…' : notice || (dirty ? '有未保存修改' : '已与保存的草稿同步')}</span>
                <DSButton type="submit" variant="primary" disabled={working || !dirty || conflict}>保存布局</DSButton>
              </div>
          </div>}
          </div>
          {editable && !pageId && <div className="layout-editor__save" aria-busy={working}>
            <span role="status">{saving ? '正在保存布局…' : notice || (dirty ? '有未保存修改' : '已与保存的草稿同步')}</span>
            {workspace && <DSButton type="button" variant="secondary" disabled={working || !dirty} onClick={() => { if (window.confirm('撤销本次未保存的外框修改？主题修改将保留。')) { setDraft(saved?.layouts ?? null); setNotice('已撤销本次外框修改。') } }}>撤销修改</DSButton>}
            <DSButton type="submit" variant="primary" disabled={working || !dirty || conflict}>保存外框</DSButton>
          </div>}
        </form>}
        {!workspace && !pageId && !!mappedPages?.length && <nav className="layout-editor__row-actions" aria-label="项目页面预览"><span className="layout-editor__muted">页面预览</span>
          {mappedPages.map(item => <Link key={item.id} to={pagePreviewHref(item.id)} state={location.state}>{item.name}</Link>)}
        </nav>}
      </>}
  </section>
}


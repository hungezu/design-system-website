import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { defaultProjectId, getProject, publicBaselineProject } from '../data/projects'
import { resolveProjectTheme } from '../services/theme-resolver'
import { loadReleaseAsset as fetchReleaseAsset, loadReleaseCatalog, selectRelease, type ReleaseAssetName, type ReleaseCatalogEntry, DRAFT_VERSION, isDraftVersion } from '../services/release-catalog'
import { ProjectContext } from './project-context'
import { resolveAccessibleProjectId, useAccess } from './access-context'
import { defaultProjectTheme, projectThemeOverrides, resolvePreviewTheme, type ProjectThemeSettings } from '../services/project-theme'
import { api } from '../services/workspace-api'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { isStaticDemo } from '../services/environment'
const storageKey = 'design-intelligence-current-project'
const versionStorageKey = 'design-intelligence-project-versions'
function storedVersions(): Record<string, string> { try { return JSON.parse(localStorage.getItem(versionStorageKey) ?? '{}') } catch { return {} } }
interface ThemeResponse { theme: ProjectThemeSettings; revision: number }
interface ThemeState extends ThemeResponse { key: string; generation: number }
interface CatalogState { generation: number; entries: ReleaseCatalogEntry[]; loading: boolean; error: string | null }
export function ProjectProvider({ children }: { children: ReactNode }) {
  const location = useLocation(); const { visibleProjectIds, user, projectRole } = useAccess()
  const [projectId, setProjectIdState] = useState(() => localStorage.getItem(storageKey) ?? defaultProjectId)
  const routeProjectId = location.pathname.match(/^\/projects\/([^/]+)/)?.[1]
  const accessibleProjectId = resolveAccessibleProjectId(routeProjectId ?? projectId, visibleProjectIds, defaultProjectId)
  const project = getProject(accessibleProjectId) ?? publicBaselineProject
  const identity = `${user.id}:${project.id}`
  const [selectedVersions, setSelectedVersions] = useState(storedVersions)
  const [attempt, setAttempt] = useState(0)
  const hasProject = visibleProjectIds.includes(project.id)
  const role = projectRole(project.id)
  // A -> B -> A is a new reading session. Page/version navigation within A
  // keeps its draft session, so a completed save remains available on Back.
  const scopeKey = `${identity}:${hasProject}:${role}:${attempt}`
  const scope = useRef({ key: scopeKey, generation: 0 })
  if (scope.current.key !== scopeKey) scope.current = { key: scopeKey, generation: scope.current.generation + 1 }
  const generation = scope.current.generation
  const [state, setState] = useState<ThemeState | null>(() => isStaticDemo ? { key: identity, generation, theme: defaultProjectTheme(project), revision: 0 } : null)
  const committedTheme = useRef(state)
  const [catalog, setCatalog] = useState<CatalogState>({ generation, entries: [], loading: true, error: null })
  const releaseCatalog = catalog.generation === generation ? catalog.entries : []
  const releaseLoading = catalog.generation !== generation || catalog.loading
  const releaseError = catalog.generation === generation ? catalog.error : null
  const currentState = state?.key === identity && state.generation === generation ? state : null
  const projectTheme = currentState?.theme ?? defaultProjectTheme(project)
  const isCurrent = useCallback(() => scope.current.generation === generation, [generation])
  const commitTheme = useCallback((next: ThemeResponse) => {
    if (scope.current.generation !== generation) return null
    const previous = committedTheme.current
    const accepted = previous?.key === identity && previous.generation === generation && previous.revision > next.revision
      ? previous : { ...next, key: identity, generation }
    committedTheme.current = accepted
    setState(accepted)
    return accepted.theme
  }, [generation, identity])
  const routeVersion = new URLSearchParams(location.search).get('version')
  const resolvedProject = useMemo(() => ({ ...project, tokenOverrides: { ...project.tokenOverrides, ...projectThemeOverrides(projectTheme) } }), [project, projectTheme])
  const theme = useMemo(() => resolvePreviewTheme(projectTheme, resolveProjectTheme(resolvedProject)), [projectTheme, resolvedProject])
  const releases = releaseCatalog.filter(entry => entry.projectId === project.releaseProjectId)
  const release = selectRelease(releases, project.releaseProjectId, routeVersion && !isDraftVersion(routeVersion) ? routeVersion : selectedVersions[project.id])
  useEffect(() => {
    if (!hasProject) { setCatalog({ generation, entries: [], loading: false, error: null }); return }
    setCatalog({ generation, entries: [], loading: true, error: null })
    if (isStaticDemo) {
      const controller = new AbortController()
      commitTheme({ theme: defaultProjectTheme(project), revision: 0 })
      loadReleaseCatalog(controller.signal)
        .then(entries => { if (!controller.signal.aborted && isCurrent()) setCatalog({ generation, entries, loading: false, error: null }) })
        .catch(err => { if (!controller.signal.aborted && isCurrent()) setCatalog({ generation, entries: [], loading: false, error: err instanceof Error ? err.message : '版本目录读取失败。' }) })
      return () => controller.abort()
    }
    const controller = new AbortController()
    Promise.all([
      api<ThemeResponse>(`/projects/${project.id}/theme`, { signal: controller.signal }),
      api<ReleaseCatalogEntry[]>(`/projects/${project.id}/releases`, { signal: controller.signal }),
    ]).then(([next, entries]) => { if (!controller.signal.aborted && isCurrent()) { commitTheme(next); setCatalog({ generation, entries, loading: false, error: null }) } })
      .catch(err => { if (!controller.signal.aborted && isCurrent()) setCatalog({ generation, entries: [], loading: false, error: err instanceof Error ? err.message : '项目加载失败。' }) })
    return () => controller.abort()
    // Session refresh can replace a project's metadata object. Only a new
    // scope/explicit retry should restart this read and replace its UI state.
  }, [project.id, hasProject, generation, commitTheme, isCurrent])
  useEffect(() => { if (hasProject) localStorage.setItem(storageKey, project.id) }, [project.id, hasProject])
  useEffect(() => { localStorage.setItem(versionStorageKey, JSON.stringify(selectedVersions)) }, [selectedVersions])
  const setProjectId = (next: string) => { if (visibleProjectIds.includes(next)) setProjectIdState(next) }
  const setReleaseVersion = (version: string) => { if (releases.some(entry => entry.version === version)) setSelectedVersions(current => ({ ...current, [project.id]: version })) }
  const publishDraft = async (input: { version: string; note: string; requireDeliverable?: boolean }) => {
    if (projectRole(project.id) !== 'project-admin') throw new Error('发布版本需要项目管理员权限。')
    const entry = await api<ReleaseCatalogEntry>(`/projects/${project.id}/releases`, { method: 'POST', body: input })
    if (isCurrent()) { setCatalog(current => ({ ...current, entries: [entry, ...current.entries] })); setSelectedVersions(current => ({ ...current, [project.id]: entry.version })) }
    return entry
  }
  const loadReleaseAsset = useCallback(<T,>(name: ReleaseAssetName) => release ? fetchReleaseAsset<T>(release, name) : Promise.reject(new Error('当前项目没有可读取的发布版本')), [release])
  const saveProjectTheme = async (settings: ProjectThemeSettings) => {
    if (isStaticDemo) throw new Error('公开演示不保存项目数据。')
    const saved = committedTheme.current
    if (!isCurrent() || saved?.generation !== generation || saved.key !== identity || !role || role === 'viewer') throw new Error('没有编辑此项目的权限。')
    const next = await api<ThemeResponse>(`/projects/${project.id}/theme`, { method: 'PUT', body: { theme: settings, revision: saved.revision } })
    if (!commitTheme(next)) throw new DOMException('项目编辑范围已变化。', 'AbortError')
  }
  const reloadProjectTheme = async () => {
    if (isStaticDemo) return projectTheme
    if (!isCurrent() || !hasProject) throw new DOMException('项目读取范围已变化。', 'AbortError')
    const next = await api<ThemeResponse>(`/projects/${project.id}/theme`)
    const accepted = commitTheme(next)
    if (!accepted) throw new DOMException('项目读取范围已变化。', 'AbortError')
    return accepted
  }
  const projectRoute = location.pathname.startsWith('/projects/') && hasProject
  return <ProjectContext.Provider value={{ project, theme, setProjectId, releases, release, releaseLoading, releaseError, setReleaseVersion, publishDraft, loadReleaseAsset, projectTheme, saveProjectTheme, restoreProjectTheme: () => projectTheme, reloadProjectTheme }}>
    <div className="theme-root bds-scope workspace-theme-root" data-theme-mode="light" data-project-id={project.id} data-project-mode={!routeVersion || isDraftVersion(routeVersion) ? DRAFT_VERSION : 'frozen'} data-release-version={!routeVersion || isDraftVersion(routeVersion) ? DRAFT_VERSION : release?.version ?? 'loading'}>
      {projectRoute && (!currentState || releaseError) ? <div className="page route-state">{releaseError ? <><h1>项目暂时无法加载</h1><p role="alert">{releaseError}</p><DSButton onClick={() => setAttempt(value => value + 1)}>重新加载</DSButton><a href="/projects">返回项目列表</a></> : <p role="status">正在加载项目配置…</p>}</div> : children}
    </div>
  </ProjectContext.Provider>
}

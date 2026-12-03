import { Component, lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { AppLayout } from '../components/AppLayout'
import { Home } from '../pages/Home'
import { Projects } from '../pages/Projects'
import { SearchResults } from '../pages/SearchResults'
import { NotFound } from '../pages/NotFound'
import { canManage, useAccess } from './access-context'
import { LegacyProjectRedirect, ProjectSpace } from './ProjectSpace'
import { PermissionRecovery } from '../components/PermissionRecovery'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import SystemExamples from '../pages/SystemExamples'

function lazyWithRetry<T extends Parameters<typeof lazy>[0]>(factory: T, key: string) {
  return lazy((async () => {
    try {
      const mod = await factory()
      try { sessionStorage.removeItem(`chunk-retry:${key}`) } catch { /* ignore storage errors */ }
      return mod
    } catch (error) {
      try {
        const storageKey = `chunk-retry:${key}`
        if (!sessionStorage.getItem(storageKey)) {
          sessionStorage.setItem(storageKey, '1')
          window.location.reload()
        }
      } catch { /* ignore storage errors */ }
      throw error
    }
  }) as T)
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) {
      return (
        <div className="page route-state" role="alert">
          <h1>页面模块加载失败</h1>
          <p>当前网络不稳定或站点已发布新版本，请重新加载页面以获取最新资源。</p>
          <DSButton variant="primary" onClick={() => { this.setState({ hasError: false }); window.location.reload() }}>重新加载页面</DSButton>
        </div>
      )
    }
    return this.props.children
  }
}

const Assets = lazyWithRetry(() => import('../pages/Assets').then(m => ({ default: m.Assets })), 'Assets')
const Patterns = lazyWithRetry(() => import('../pages/Patterns').then(m => ({ default: m.Patterns })), 'Patterns')
const AssetDetail = lazyWithRetry(() => import('../pages/AssetDetail').then(m => ({ default: m.AssetDetail })), 'AssetDetail')
const Audit = lazyWithRetry(() => import('../pages/Audit').then(m => ({ default: m.Audit })), 'Audit')
const PatternDetail = lazyWithRetry(() => import('../pages/PatternDetail').then(m => ({ default: m.PatternDetail })), 'PatternDetail')
const QuickStart = lazyWithRetry(() => import('../pages/QuickStart').then(m => ({ default: m.QuickStart })), 'QuickStart')
const Components = lazyWithRetry(() => import('../pages/Components').then(m => ({ default: m.Components })), 'Components')
const Templates = lazyWithRetry(() => import('../pages/Templates').then(m => ({ default: m.Templates })), 'Templates')
const Releases = lazyWithRetry(() => import('../pages/Releases').then(m => ({ default: m.Releases })), 'Releases')
const UsersPage = lazyWithRetry(() => import('../pages/UsersPage').then(m => ({ default: m.UsersPage })), 'UsersPage')
const ProjectMembers = lazyWithRetry(() => import('../pages/ProjectMembers').then(m => ({ default: m.ProjectMembers })), 'ProjectMembers')
const NewProject = lazyWithRetry(() => import('../pages/NewProject').then(m => ({ default: m.NewProject })), 'NewProject')
const ProjectDetail = lazyWithRetry(() => import('../pages/ProjectDetail').then(m => ({ default: m.ProjectDetail })), 'ProjectDetail')
const ProjectLayoutEditor = lazyWithRetry(() => import('../pages/ProjectLayoutEditor').then(m => ({ default: m.ProjectLayoutEditor })), 'ProjectLayoutEditor')
const Announcements = lazyWithRetry(() => import('../pages/Announcements').then(m => ({ default: m.Announcements })), 'Announcements')
const ThemeEditor = lazyWithRetry(() => import('../pages/ThemeEditor').then(m => ({ default: m.ThemeEditor })), 'ThemeEditor')

function ManagementRoute() {
  const { user } = useAccess()
  return user.platformRole === 'admin' ? <UsersPage /> : <PermissionRecovery kind="platform" />
}

function MembersRoute() {
  const { user } = useAccess()
  return canManage(user.role) ? <ProjectMembers /> : <PermissionRecovery kind="members" />
}
function ThemeRoute() {
  const { user } = useAccess()
  const location = useLocation()
  if (user.role !== 'viewer') return <ThemeEditor />
  if (location.hash === '#project-shell') return <div className="page"><h1>主题配置</h1><ProjectLayoutEditor /></div>
  return <PermissionRecovery kind="theme" />
}
function ProjectLayoutRedirect({ projectId }: { projectId?: string }) {
  const route = useParams()
  const location = useLocation()
  return <Navigate replace to={{ pathname: `/projects/${encodeURIComponent(projectId ?? route.projectId ?? '')}/foundations/theme`, search: location.search, hash: '#project-shell' }} state={location.state} />
}
function ProjectWorkbenchRedirect() {
  const {projectId}=useParams(),location=useLocation(),params=new URLSearchParams(location.search)
  if(!params.has('version'))params.set('version','draft')
  return <Navigate replace to={{pathname:`/projects/${encodeURIComponent(projectId!)}/foundations/theme`,search:`?${params}`,hash:location.hash}} state={location.state}/>
}
export function App() {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<div className="page route-state" aria-busy="true"><p role="status">正在加载页面…</p></div>}>
        <Routes>
        <Route element={<AppLayout />}>
          <Route path="login" element={<Navigate to="/projects" replace />} />
          <Route index element={<Home />} />
          <Route path="quick-start" element={<QuickStart />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="templates/system-examples" element={<SystemExamples />} />
          <Route path="assets" element={<Assets />} />
          <Route path="assets/:assetId" element={<AssetDetail />} />
          <Route path="components" element={<Components />} />
          <Route path="components/:componentId" element={<Components />} />
          <Route path="patterns" element={<Patterns />} />
          <Route path="patterns/:patternId" element={<PatternDetail />} />
          <Route path="templates" element={<Templates />} />
          <Route path="templates/:assetId" element={<Templates />} />
          <Route path="projects" element={<Projects />} />
          <Route path="new-project" element={<NewProject />} />
          <Route path="projects/:projectId" element={<ProjectSpace />}>
            <Route index element={<ProjectDetail />} />
            <Route path="layouts" element={<ProjectLayoutRedirect />} />
            <Route path="members" element={<MembersRoute />} />
            <Route path="foundations" element={<Assets scope="project" />} />
            <Route path="foundations/:assetId" element={<AssetDetail scope="project" />} />
            <Route path="foundations/theme" element={<ThemeRoute />} />
            <Route path="components" element={<Components />} />
            <Route path="components/:componentId" element={<Components />} />
            <Route path="patterns" element={<Patterns />} />
            <Route path="patterns/:patternId" element={<PatternDetail />} />
            <Route path="templates" element={<Templates />} />
            <Route path="templates/:assetId" element={<Templates />} />
            <Route path="releases" element={<Releases />} />
            <Route path="workbench" element={<ProjectWorkbenchRedirect />} />
            <Route path="audit" element={<Audit />} />
          </Route>
          <Route path="audit" element={<LegacyProjectRedirect>{(projectId) => <Navigate to={`/projects/${projectId}/audit`} replace />}</LegacyProjectRedirect>} />
          <Route path="releases" element={<LegacyProjectRedirect>{(projectId) => <Navigate to={`/projects/${projectId}/releases`} replace />}</LegacyProjectRedirect>} />
          <Route path="workbench" element={<LegacyProjectRedirect>{(projectId) => <Navigate to={`/projects/${projectId}/foundations/theme?version=draft`} replace />}</LegacyProjectRedirect>} />
          <Route path="layouts" element={<LegacyProjectRedirect>{(projectId) => <ProjectLayoutRedirect projectId={projectId} />}</LegacyProjectRedirect>} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="users" element={<ManagementRoute />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { isStaticDemo } from './environment'
import { loadReleaseCatalog, type ReleaseCatalogEntry } from './release-catalog'
import { api } from './workspace-api'
import type { ProjectConfig } from '../types/design-system'

/** The provider's default project is not proof that the user selected one. */
export function useTaskScope() {
  const access = useAccess()
  const [params] = useSearchParams()
  const requestedProject = params.get('project')
  const version = params.get('version') || 'draft'
  const readState = access.projectReadState ?? 'ready'
  const visibleProjects = readState === 'ready' ? access.session.projects.filter(project => access.visibleProjectIds.includes(project.id)) : []
  const project = visibleProjects.find(item => item.id === requestedProject) ?? null
  const role = project ? access.projectRole(project.id) : undefined
  return { ...access, params, requestedProject, version, readState, visibleProjects, project, role }
}

export function useTaskReleases(project: ProjectConfig | null) {
  const { user } = useAccess()
  const [attempt, setAttempt] = useState(0)
  const projectId = project?.id, releaseProjectId = project?.releaseProjectId
  const key = useMemo(() => ({ account: user.id, projectId, releaseProjectId, attempt }), [user.id, projectId, releaseProjectId, attempt])
  const [result, setResult] = useState<{ key: object; entries: ReleaseCatalogEntry[]; error?: string } | null>(null)
  useEffect(() => {
    if (!projectId) return
    const controller = new AbortController()
    const request = isStaticDemo ? loadReleaseCatalog(controller.signal) : api<ReleaseCatalogEntry[]>(`/projects/${encodeURIComponent(projectId)}/releases`, { signal: controller.signal })
    request.then(entries => {
      if (!controller.signal.aborted) setResult({ key, entries: entries.filter(entry => entry.projectId === releaseProjectId) })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, entries: [], error: error instanceof Error ? error.message : '版本目录读取失败。' })
    })
    return () => controller.abort()
  }, [key, projectId, releaseProjectId])
  const current = result?.key === key ? result : null
  return { entries: current?.entries ?? [], error: current?.error, loading: !!project && !current, retry: () => setAttempt(value => value + 1) }
}

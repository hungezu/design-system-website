import type { ProjectRole } from './access-types'
import { projectDestination } from './asset-navigation'
import type { ReleaseCatalogEntry } from './release-catalog'

export type StartTask = 'start' | 'assets' | 'edit' | 'delivery'
export const taskLabels: Record<StartTask, string> = { start: '快速开始', assets: '查找项目资产', edit: '配置项目主题', delivery: '获取冻结资料' }
export function startTask(value: string | null): StartTask { return value === 'assets' || value === 'edit' || value === 'delivery' ? value : 'start' }
export function canEditTask(role?: ProjectRole) { return role === 'editor' || role === 'project-admin' }
export function taskVersionLabel(entry: Pick<ReleaseCatalogEntry, 'version' | 'migrationStatus'>) {
  return `v${entry.version} · ${entry.migrationStatus === 'legacy-unfrozen' ? '历史资料（未冻结）' : '冻结版'}`
}
export function quickStartDestination(projectId: string | null, version = 'draft', task: StartTask = 'start', choose?: 'project' | 'version', query?: string | null) {
  const params = new URLSearchParams()
  if (projectId) { params.set('project', projectId); params.set('version', version) }
  if (task !== 'start') params.set('task', task)
  if (choose) params.set('choose', choose)
  if (query) params.set('q', query)
  return `/quick-start${params.size ? `?${params}` : ''}`
}
export function taskProjectDestination(projectId: string, section: string, version: string, query?: string | null) {
  const target = projectDestination(projectId, section, new URLSearchParams({ version }))
  return query ? `${target}&q=${encodeURIComponent(query)}` : target
}

import { relationScope, relationUrl, type RelationLocation } from './resource-relation-navigation'
export interface TaskDirectoryOrigin { url: string; scope: string; key: string; trigger: string; top: number; left: number; state: Record<string, unknown> }
let pending: { origin: TaskDirectoryOrigin; target: string } | null = null
const directoryScope = (location: Pick<RelationLocation, 'pathname' | 'search'>) => location.pathname.startsWith('/projects/') ? relationScope(location) : 'public'
export function taskDirectoryOrigin(location: RelationLocation, trigger: string): TaskDirectoryOrigin {
  const state = location.state && typeof location.state === 'object' ? { ...location.state as Record<string, unknown> } : {}
  delete state.taskDirectoryOrigin; delete state.taskDirectoryReturn
  return { url: relationUrl(location), scope: directoryScope(location), key: location.key, trigger, top: window.scrollY, left: window.scrollX, state }
}
export function validTaskDirectoryOrigin(value: unknown, location: RelationLocation): value is TaskDirectoryOrigin {
  if (!value || typeof value !== 'object') return false
  const source = value as TaskDirectoryOrigin
  return typeof source.url === 'string' && /^\/(?:projects\/[^/?#]+\/)?(?:patterns|templates)(?:[?#]|$)/.test(source.url) && source.scope === directoryScope(location) && directoryScope(new URL(source.url, 'https://task.invalid')) === source.scope && /^task-(?:pattern|template)-[a-z-]+(?:--layout-(?:basic|advanced|bulk|grouped-header|related|grouped))?$/.test(source.trigger) && Number.isFinite(source.top) && Number.isFinite(source.left) && Boolean(source.state && typeof source.state === 'object')
}
export function captureTaskDirectoryVisit(origin: TaskDirectoryOrigin, target: string) { pending = { origin, target } }
export function taskDirectoryReturning(location: RelationLocation) {
  const explicit = (location.state as Record<string, unknown> | null)?.taskDirectoryReturn
  if (validTaskDirectoryOrigin(explicit, location) && explicit.url === relationUrl(location)) return explicit
  if (pending?.origin.url === relationUrl(location) && pending.origin.key === location.key) return pending.origin
  return null
}
export const clearTaskDirectoryReturn = () => { pending = null }

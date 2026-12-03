import type { ReleaseCatalogEntry } from './release-catalog'

export const resourceTypes = [
  { id: 'foundations', publicPath: '/assets', label: '设计基础' },
  { id: 'components', publicPath: '/components', label: '组件' },
  { id: 'patterns', publicPath: '/patterns', label: '交互模式' },
  { id: 'templates', publicPath: '/templates', label: '页面模板' },
] as const
export type ResourceType = typeof resourceTypes[number]['id']
/** UI grouping only. Legacy resource IDs and destination parsing remain intact. */
export const navigationResourceTypes = [resourceTypes[0], resourceTypes[1], { ...resourceTypes[2], label: '场景方案' }] as const
export const resourceNavigationCurrent = (current: ResourceType, target: ResourceType) => current === target || current === 'templates' && target === 'patterns'

export function resourceDestination(type: ResourceType, projectId: string | null, search = '') {
  const source = new URLSearchParams(search), next = new URLSearchParams()
  if (projectId && source.has('version')) next.set('version', source.get('version')!)
  if (source.has('q')) next.set('q', source.get('q')!)
  const resource = resourceTypes.find(item => item.id === type)!
  const pathname = projectId ? `/projects/${encodeURIComponent(projectId)}/${type}` : resource.publicPath
  return pathname + (next.size ? `?${next}` : '')
}

/** Only real resource routes participate; theme configuration is a separate task. */
export function resourceScope(pathname: string): { projectId: string | null; type: ResourceType } | null {
  if (/^\/projects\/[^/]+\/foundations\/theme\/?$/.test(pathname)) return null
  const project = pathname.match(/^\/projects\/([^/]+)\/(foundations|components|patterns|templates)(?:\/|$)/)
  if (project) return { projectId: project[1], type: project[2] as ResourceType }
  const resource = resourceTypes.find(item => pathname === item.publicPath || pathname.startsWith(`${item.publicPath}/`))
  return resource ? { projectId: null, type: resource.id } : null
}

/** The request comes from the URL, never selectRelease's fallback. */
export function requestedVersionState(requested: string | null, entries: readonly Pick<ReleaseCatalogEntry, 'version'>[], loading: boolean, error: string | null) {
  const value = requested ?? 'draft'
  if (value === 'draft') return { value, kind: 'draft' as const, label: '当前草稿' }
  if (loading) return { value, kind: 'loading' as const, label: `正在读取版本：${value}` }
  if (error) return { value, kind: 'error' as const, label: `版本读取失败：${value}` }
  if (!entries.some(item => item.version === value)) return { value, kind: 'missing' as const, label: `版本不可用：${value}` }
  return { value, kind: 'confirmed' as const, label: `v${value}` }
}

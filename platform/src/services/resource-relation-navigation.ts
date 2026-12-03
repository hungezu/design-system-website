export interface RelationLocation { pathname: string; search: string; hash: string; key: string; state?: unknown }
export interface RelationOrigin { url: string; scope: string; trigger: string; key: string; state: Record<string, unknown> }
let pendingReturn: { origin: RelationOrigin; target: string } | null = null
export const captureRelationVisit = (origin: RelationOrigin, target: string) => { pendingReturn = { origin, target } }
export const clearRelationReturn = () => { pendingReturn = null }
export function discardRelationReturnUnlessTarget(location: RelationLocation) { if (pendingReturn?.target !== relationUrl(location)) pendingReturn = null }
export function relationReturnFor(location: RelationLocation): RelationOrigin | null {
  const explicit = (location.state as Record<string, unknown> | null)?.resourceRelationReturn
  return validRelationOrigin(explicit, location) && explicit.url === relationUrl(location) ? explicit : pendingReturn?.origin.url === relationUrl(location) && pendingReturn.origin.key === location.key ? pendingReturn.origin : null
}
export const relationUrl = (location: Pick<RelationLocation, 'pathname' | 'search' | 'hash'>) => location.pathname + location.search + location.hash
export function relationScope(location: Pick<RelationLocation, 'pathname' | 'search'>) {
  return (location.pathname.match(/^\/projects\/[^/]+/)?.[0] ?? 'public') + '/' + (new URLSearchParams(location.search).get('version') ?? 'draft')
}
export function relationDestination(location: RelationLocation, kind: 'pattern' | 'template', id: string) {
  const prefix = location.pathname.match(/^\/projects\/[^/]+/)?.[0] ?? ''
  const query = new URLSearchParams(location.search)
  // Resource-specific parameters belong to the saved source, never the destination.
  query.delete('scenario'); query.delete('variant');query.delete('node')
  const search = query.toString()
  return `${prefix}/${kind === 'pattern' ? 'patterns' : 'templates'}/${encodeURIComponent(id)}${search ? '?' + search : ''}`
}
export function relationOrigin(location: RelationLocation, trigger: string): RelationOrigin {
  const state = location.state && typeof location.state === 'object' ? { ...location.state as Record<string, unknown> } : {}
  delete state.resourceRelationOrigin; delete state.resourceRelationReturn
  return { url: relationUrl(location), scope: relationScope(location), trigger, key: location.key, state }
}
export function validRelationOrigin(value: unknown, location: RelationLocation): value is RelationOrigin {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<RelationOrigin>
  if (typeof item.url !== 'string' || typeof item.trigger !== 'string' || typeof item.key !== 'string' || item.scope !== relationScope(location)) return false
  if (!/^relation-(pattern|template)-[a-z-]+$/.test(item.trigger) || !/^\/(?:projects\/[^/?#]+\/)?(?:patterns\/pattern-[a-z-]+|templates\/template-[a-z-]+)(?:[?#]|$)/.test(item.url)) return false
  const url = new URL(item.url, 'https://resource.invalid')
  return relationScope(url) === item.scope && Boolean(item.state && typeof item.state === 'object')
}

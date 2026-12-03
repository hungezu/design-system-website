import {resolveComponentAdmission} from './component-admission'
export function componentsForProjectContext<T extends { componentId: string }>(
  catalog: readonly T[],
  projectComponentIds: readonly string[],
  releasedComponentIds?: readonly string[],
  capturedAliasIds:readonly string[]=[],
) {
  const projectIds = new Set(projectComponentIds)
  const releasedIds = releasedComponentIds ? new Set(releasedComponentIds) : null
  return catalog.filter(component=>{
    const id=component.componentId,canonical=resolveComponentAdmission(id)?.canonicalId??id
    if(projectIds.has(id)&&(!releasedIds||releasedIds.has(id)))return true
    return canonical!==id&&projectIds.has(canonical)&&(!releasedIds||(releasedIds.has(canonical)&&capturedAliasIds.includes(id)))
  })
}

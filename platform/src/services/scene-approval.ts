import { getRuntimeComponent } from '../runtime/registry'
import type { PageTemplateAsset, ProjectConfig } from '../types/design-system'

export function unapprovedSceneComponents(required: readonly string[], approved: readonly string[]) {
  return required.filter(id => !approved.includes(id))
}

export function isProjectSceneAvailable(template: PageTemplateAsset, project: ProjectConfig) {
  return template.status !== 'draft' && template.platforms.includes(project.platform) &&
    !unapprovedSceneComponents(template.requiredComponents, project.componentIds).length
}

/** Apply only to current project configuration. Frozen snapshots carry their own approval list. */
export function withStandardSceneComponents(project: ProjectConfig): ProjectConfig {
  // Exact compatibility set from accepted r6, not today's mutable templates.
  const baseline = project.platform==='web'?R6_SCENE_COMPATIBILITY_IDS:[]
  // Only real runtime exports can enter the default baseline. A missing dependency
  // stays unavailable through the existing approval and package preflight checks.
  const additions = unapprovedSceneComponents(baseline, project.componentIds).filter(id => getRuntimeComponent(id))
  return additions.length ? { ...project, componentIds: [...new Set([...project.componentIds, ...additions])] } : project
}
export const R6_SCENE_COMPATIBILITY_IDS:readonly string[]=['input','select','button','table','pagination','dialog','form','textarea','checkbox','badge','alert','loading','empty','toast','tree','date-range-picker','line-chart','chat-list-view','chat-conversation','chat-message','prompt-input','prompt-suggestion','chat-message-actions']

import type { ProjectConfig } from '../../types/design-system'
import { R6_SCENE_COMPATIBILITY_IDS } from '../../services/scene-approval'
import { CHART_COMPONENT_IDS } from '../chart-components'

/** Synthetic public baseline. The authenticated server supplies each user's actual project list. */
export const publicBaselineProject: ProjectConfig = {
  id: 'public-workspace', releaseProjectId: 'public-workspace', name: '示例工作区', shortName: '示例工作区',
  description: '以合成资料演示设计规范管理。', platform: 'web',
  brandPrimary: '#165DFF', brandSecondary: '#E8F0FF', fontFamily: '"Noto Sans SC Variable", sans-serif',
  radiusScale: 1, density: 'comfortable', themeMode: 'light', tokenOverrides: {},
  specialRules: [], customAssetIds: [],
  componentIds: R6_SCENE_COMPATIBILITY_IDS.filter(id => !CHART_COMPONENT_IDS.includes(id)),
  status: 'demo', iconRegistryVersion: '1.1.0',
}
export const projects: ProjectConfig[] = [publicBaselineProject]
export const defaultProjectId = publicBaselineProject.id
export function getProject(id: string) { return projects.find(project => project.id === id) }
export function setRuntimeProjects(next: ProjectConfig[]) { projects.splice(0, projects.length, ...next) }

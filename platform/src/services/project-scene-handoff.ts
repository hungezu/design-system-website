import {sceneLayoutInstructions,type SceneLayoutDelivery} from './scene-layout-delivery'
import { verifyProjectReference } from './project-design-reference'
import type { TemplateLayout, TemplateState } from './template-selection'
import { recoveryRulesMarkdown, type ScenarioRecoveryRule } from './scenario-recovery-rules'
import type { DesignMarkdownReference } from './design-markdown-import'
import { projectReferenceMarkdown } from './project-design-reference'
import type { ProjectLayoutDraft } from './project-layout'
import { PROJECT_LAYOUT_GUIDANCE } from './project-layout'
import { AI_WORKSPACE_RULE_MARKER } from './ai-workspace-contract'
import { aiComponentMarkdown } from './ai-component-markdown'

export interface SceneHandoffSelection {
  projectId: string
  releaseProjectId: string
  version: string
  scene: string
  variant: TemplateLayout
  state: TemplateState
  pageId?:string
  structure?:string
  layoutSource?: 'manifest'|'full'
}

export interface ProjectSceneHandoffData {
  effectivePageRoles?: import('./page-layout-roles').PageLayoutRoles
  projectShell?:import('./project-application-shell').CapturedProjectShell
  resolvedPageLayout?: ReturnType<typeof import('./project-page-layout').resolveProjectPageLayout>
  layoutArtifact?:SceneLayoutDelivery
  coverage?: { scope?: string; selectedLayout?: unknown; referenceStatus?: string; patternIds?: string[]; relatedComponentIds?: string[]; missingComponentApis?: string[] }
  componentRecipes?: unknown[]
  projectReference?: DesignMarkdownReference
  projectLayout?: ProjectLayoutDraft
  layoutGuidance?: string
  source: {
    kind: string
    project: { id: string; name: string; releaseProjectId: string }
    version: string
    themeRevision?: number
    layoutRevision?: number
    runtimeBuildId?: string
    checksum: string
  }
  scene: {
    id: string
    version: string
    variant: TemplateLayout
    state: TemplateState
    structure?:string
    template: unknown
    patterns: unknown[]
    implementationRules?: readonly ScenarioRecoveryRule[]
  }
  requiredComponents: string[]
  approvedComponents: unknown[]
  componentApi: unknown[]
  theme: { tokens: Record<string, string>; css: string }
  executablePackage: { status: string }
}

export function sceneHandoffPath({ projectId, scene, version, variant, state, layoutSource,pageId,structure }: SceneHandoffSelection) {
  const query = new URLSearchParams({ scene, version, variant, state })
  if(pageId)query.set('pageId',pageId)
  if(structure)query.set('structure',structure)
  if(layoutSource)query.set('layoutSource',layoutSource)
  return `/projects/${encodeURIComponent(projectId)}/scene-handoff?${query}`
}

export function verifyProjectSceneHandoff(data: ProjectSceneHandoffData, expected: SceneHandoffSelection) {
  const { source, scene, theme } = data
  if (source?.project?.id !== expected.projectId || source.project.releaseProjectId !== expected.releaseProjectId ||
      source.version !== expected.version || typeof source.checksum !== 'string' || !source.checksum ||
      scene?.id !== expected.scene || scene.variant !== expected.variant || scene.state !== expected.state || (expected.structure!==undefined&&scene.structure!==expected.structure) ||
      !theme?.tokens || !Object.keys(theme.tokens).length ||
      Object.entries(theme.tokens).some(([name, value]) => !name.startsWith('--') || typeof value !== 'string') ||
      typeof theme.css !== 'string' || !Array.isArray(data.requiredComponents) || !Array.isArray(data.approvedComponents) ||
      !Array.isArray(data.componentApi)) {
    throw new Error('读取的 AI 资料与所选项目、版本或场景不一致。')
  }
  verifyProjectReference(data.projectReference)
  if(expected.pageId&&data.resolvedPageLayout?.pageId!==expected.pageId)throw new Error('页面映射与请求不一致。')
  return data
}

export function buildProjectSceneHandoff(data: ProjectSceneHandoffData) {
  const { source, scene, requiredComponents } = data
  const templateRules = (scene.template as {rules?:string[]})?.rules ?? []
  const layoutRules = templateRules.filter(rule => rule.startsWith(AI_WORKSPACE_RULE_MARKER))
  const pkg = data.executablePackage as {status:string;packageName?:string}
  const aiExample = layoutRules.length && pkg.status==='ready' && pkg.packageName
    ? aiComponentMarkdown(pkg.packageName,'project',layoutRules,new Set((data.componentApi as {runtimeExport:string}[]).map(item=>item.runtimeExport))) : ''
  const call = {
    name: 'resolve_scene_handoff',
    arguments: {
      project: source.project.id, version: source.version, scene: scene.id,
      variant: scene.variant, state: scene.state, ...(scene.structure?{structure:scene.structure}:{}), ...(data.resolvedPageLayout?{pageId:data.resolvedPageLayout.pageId}:{}), ...(data.layoutArtifact?.status==='available'?{layoutSource:data.layoutArtifact.sourceMode}:{}), checksum: source.checksum,
    },
  }
  const revisions = source.version === 'draft'
    ? [`- 主题修订：${source.themeRevision}`, ...(source.layoutRevision === undefined ? [] : [`- 布局修订：${source.layoutRevision}`])]
    : []
  const markdown = [
    '# 项目场景 · AI 资料', '',
    `- 项目：${source.project.id}`,
    `- 版本：${source.version}`,
    ...revisions,
    `- 场景：${scene.id} / ${scene.version}`,
    `- 功能变体：${scene.variant}`,
    ...(scene.structure?[`- 几何布局：${scene.structure}`]:[]),
    `- 演示起点：${scene.state}`,
    `- 资料校验值：${source.checksum}`,
    ...(source.runtimeBuildId ? [`- 参考运行时：${source.runtimeBuildId}`] : []),
    `- 所需组件：${requiredComponents.join('、')}`, '',
    '## 调用与核对', '',
    '在本机 AI 已连接此项目后，按以下参数读取同一份资料。生成时用所选布局和获准组件，演示起点用来核对对应状态。', '',
    '```json', JSON.stringify(call, null, 2), '```', '',
    ...(scene.implementationRules?.length
      ? ['## 实施规则分级', '', recoveryRulesMarkdown(scene.implementationRules), '']
      : []),
    ...(data.coverage ? ['## 资料覆盖范围', '', JSON.stringify(data.coverage, null, 2), '仅覆盖所选场景与列出的关联规则；不代表全部业务页面。缺项不可猜测 API。', ''] : []),
    '## 可复用布局交付', '', sceneLayoutInstructions(data.layoutArtifact), '',
    ...(data.effectivePageRoles?['## 所选映射的有效信息角色','',data.effectivePageRoles.applicability,'',...data.effectivePageRoles.roles.map(r=>`- ${r.label}（${r.required?'必需':'按需'}）：${r.description}`),'',`滚动：${data.effectivePageRoles.scroll.owner}；吸顶：${data.effectivePageRoles.scroll.sticky}；正文：${data.effectivePageRoles.scroll.flow}`,'']:[]),
    '## 场景与组件契约', '',
    ...(data.layoutGuidance ? [data.layoutGuidance,''] : source.version==='draft' && data.projectLayout ? [PROJECT_LAYOUT_GUIDANCE,''] : []),
    ...(layoutRules.length ? ['## AI 工作区布局','',...layoutRules.map(rule=>'- '+rule),'',aiExample] : []),
    '```json', JSON.stringify(data, null, 2), '```',
    '', projectReferenceMarkdown(data.projectReference),
  ].join('\n')
  return { call, markdown }
}

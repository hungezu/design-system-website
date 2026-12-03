import {projectNavigationSource} from '../src/services/project-navigation-source'
import {resolveSceneLayout} from '../src/examples/scene-layout-registry'
import {captureComponentCompatibility,capturedCompatibilityExports} from '../src/runtime/component-compatibility'
import {captureProjectShell} from '../src/services/project-application-shell'
import {layoutPlanningGuidance,capturedLayoutPlanningGuidance} from '../src/services/layout-planning-guidance'
import layoutSources from '../src/data/generated/scene-layout-sources.json'
import pageLayoutSources from '../src/data/generated/page-layout-sources.json'
import {resolveProjectPageLayout,resolveProjectPageShell,isScenePageLayout} from '../src/services/project-page-layout'
import type {SceneLayoutSource} from '../src/services/scene-layout-source'
import {selectSceneLayout,sceneLayoutKey,type CapturedSceneLayouts,type SceneLayoutDelivery} from '../src/services/scene-layout-delivery'
import { getDesktopComponentBinding } from '../src/design-system/component-bindings'
import { captureProjectReference, verifyProjectReference } from '../src/services/project-design-reference'
import { SCENE_CAPTURE_POLICY } from '../src/services/release-snapshot'
import { createHash } from 'node:crypto'
import { patternAssets } from '../src/data/assets/patterns'
import { templateAssets } from '../src/data/assets/templates'
import apiData from '../src/data/generated/runtime-api.json'
import runtimeBuild from '../src/data/generated/runtime-build.json'
import { getRuntimeComponent,RUNTIME_COMPONENT_REGISTRY } from '../src/runtime/registry'
import { projectPreviewVariables, type ProjectThemeSettings } from '../src/services/project-theme'
import { canonicalJson } from '../src/services/release-snapshot'
import { scenarioRecoveryRules } from '../src/services/scenario-recovery-rules'
import { templateChoice,resolveSceneStructure } from '../src/services/template-selection'
import { resolveProjectTheme } from '../src/services/theme-resolver'
import type { ProjectDeliveryStatus } from '../src/services/project-delivery'
import type { LocalReleaseSnapshot } from '../src/services/release-catalog'
import type { ProjectConfig } from '../src/types/design-system'
import { DraftResourceError } from './draft-resource-list'
import type { DesignMarkdownReference } from '../src/services/design-markdown-import'
import type { ProjectLayoutDraft } from '../src/services/project-layout'
import { PROJECT_LAYOUT_GUIDANCE } from '../src/services/project-layout'

type RecordValue = Record<string, unknown>
const record = (value: unknown): RecordValue | undefined => value && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : undefined
const records = (value: unknown): RecordValue[] => Array.isArray(value)
  ? value.filter((item): item is RecordValue => record(item) !== undefined)
  : []
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string')

export function parseSceneHandoff(params: URLSearchParams, bearer: boolean) {
  const allowed = ['scene', 'version', 'variant', 'state', 'checksum', 'layoutSource','pageId','structure', ...(bearer ? ['project'] : [])]
  const pageId=params.get('pageId')
  if(pageId!==null&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pageId))throw new DraftResourceError('PAGE_LAYOUT_INVALID','页面标识无效。',400)
  if(pageId!==null&&params.has('state')&&params.get('state')!=='ready')throw new DraftResourceError('PAGE_LAYOUT_STATE_UNAVAILABLE','页面布局只捕获正常结构，业务状态由宿主提供。',400)
  const scene = params.get('scene') ?? ''
  const structure=params.get('structure')??undefined
  if(structure!==undefined&&(pageId!==null||!resolveSceneStructure(scene,structure)))throw new DraftResourceError('PAGE_LAYOUT_CONFLICT','页面布局读取已保存结构；场景结构须属于当前场景。',400)
  const version = params.get('version') ?? ''
  const variant = params.get('variant') ?? 'basic'
  if(structure!==undefined&&resolveSceneLayout(scene,variant)?.exportName==='ProjectPageLayout')throw new DraftResourceError('PAGE_LAYOUT_CONFLICT','此来源是结构模板，不提供完整业务布局切换。',400)
  const state = params.get('state') ?? 'ready'
  const checksum = params.get('checksum')
  const layoutSource = params.get('layoutSource') ?? 'manifest'
  const choice = templateChoice(scene)
  if (!['manifest','full'].includes(layoutSource) || [...params.keys()].some(key => !allowed.includes(key) || params.getAll(key).length !== 1) ||
      version.length > 80 || (version !== 'draft' && !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) ||
      (checksum !== null && !/^sha256:[a-f0-9]{64}$/.test(checksum)) || !choice ||
      (!choice.layouts.some(layout => layout.value === variant)&&!(pageId&&scene==='template-list'&&['table','cards'].includes(variant))) || !choice.states.some(option => option === state) ||
      (variant !== 'basic' && state !== 'ready')) {
    throw new DraftResourceError('SCENE_REQUEST_INVALID', '请指定支持的场景、项目版本、布局及演示起点。显式 pageId 须匹配已保存映射；旧列表参数继续兼容。', 400)
  }
  return { scene, version, variant, state, checksum, layoutSource: layoutSource as 'manifest'|'full',...(pageId===null?{}:{pageId}),...(structure?{structure}:{}) }
}

type Selection = Omit<ReturnType<typeof parseSceneHandoff>,'layoutSource'> & {layoutSource?:'manifest'|'full'}
const projectIdentity = ({ id, name, shortName, releaseProjectId }: ProjectConfig) => ({ id, name, shortName, releaseProjectId })
const sourceUnavailable = () => new DraftResourceError('SCENE_ASSETS_UNAVAILABLE', '该来源缺少可核验的同版场景资料。', 409)
function actualSourceApi(artifact:SceneLayoutSource,approved:RecordValue[]){
 const names=new Set(artifact.imports.runtimeExports)
 const compatibility=capturedCompatibilityExports({availableComponents:approved},approved.map(item=>({id:String(item.id),runtimeExport:String(item.runtimeExport)})))
 const required=new Set([...Object.values(RUNTIME_COMPONENT_REGISTRY).filter(item=>names.has(item.runtimeExport)).map(item=>item.id),...compatibility.filter(item=>names.has(item.runtimeExport)).map(item=>item.canonicalComponentId)])
 return {requiredComponents:[...required],componentApi:approved.filter(item=>required.has(String(item.id)))}
}
function approvedRuntimeExports(approved:RecordValue[]){return [...approved.map(item=>String(item.runtimeExport)),...capturedCompatibilityExports({availableComponents:approved},approved.map(item=>({id:String(item.id),runtimeExport:String(item.runtimeExport)}))).map(item=>item.runtimeExport)]}
function sharedSourceApi<T extends {requiredComponents:string[];componentApi:RecordValue[]}>(content:T,selection:Selection,sources:CapturedSceneLayouts,approved:RecordValue[]){
 const preset=sceneLayoutKey(selection.variant,selection.state,selection.structure)
 const artifact=sources[selection.scene]?.[preset]
 return artifact&&(selection.structure!==undefined||artifact.fixtureBoundary.mode==='business-host-provided')?{...content,...actualSourceApi(artifact,approved)}:content
}
function pageSelection(selection:Selection,layout:ProjectLayoutDraft|undefined,sources:Record<string,SceneLayoutSource>,approved:RecordValue[],sceneSources:CapturedSceneLayouts={}):{resolvedPageLayout?:ReturnType<typeof resolveProjectPageLayout>;effectivePageRoles?:SceneLayoutSource['pageRoles'];requiredComponents?:string[];componentApi?:RecordValue[];layoutArtifact?:SceneLayoutDelivery}{
 if(!selection.pageId)return {}
 if(!layout)throw new DraftResourceError('PAGE_LAYOUT_NOT_CAPTURED','本版本没有捕获页面布局映射。',409)
 let resolved
 try{resolved=resolveProjectPageLayout(layout.layouts,selection.pageId,selection.scene,selection.variant)}catch(error){throw new DraftResourceError('PAGE_LAYOUT_UNAVAILABLE',String((error as Error).message),409)}
 const artifact=isScenePageLayout(resolved.layoutId)?sceneSources[selection.scene]?.[sceneLayoutKey(selection.variant,selection.state,resolved.props.structure)]:sources[resolved.layoutId]
 if(!artifact)throw new DraftResourceError('PAGE_LAYOUT_NOT_CAPTURED','本版本未捕获所选页面源码。',409)
 return {resolvedPageLayout:resolved,...(artifact.pageRoles?{effectivePageRoles:artifact.pageRoles}:{}),...actualSourceApi(artifact,approved),layoutArtifact:selectSceneLayout({[selection.scene]:{[selection.variant]:artifact}},selection.scene,selection.variant,selection.state,approvedRuntimeExports(approved),selection.layoutSource)}
}
export const sceneNotCaptured = () => new DraftResourceError('SCENE_NOT_CAPTURED', '该冻结版本未捕获所选场景，不使用当前草稿补齐。', 404)

function sceneContent(selection: Selection, template: RecordValue, availablePatterns: RecordValue[], approved: RecordValue[], policy?: RecordValue) {
  if (template.schemaVersion !== 'page-template/1' || typeof template.templateVersion !== 'string' || !template.templateVersion ||
      !strings(template.requiredComponents) || !template.requiredComponents.length || !strings(template.patternIds) ||
      !strings(template.rules) || !strings(template.necessaryStates) || !Array.isArray(template.slots)) throw sourceUnavailable()
  const requiredComponents = template.requiredComponents
  const missing = requiredComponents.filter(id => !approved.some(item => item.id === id))
  if (missing.length) {
    throw new DraftResourceError('SCENE_COMPONENT_NOT_APPROVED', `所选来源缺少场景所需的批准组件：${missing.join('、')}。`, 409)
  }
  const relatedComponentIds = strings(policy?.relatedComponentIds) ? policy.relatedComponentIds : []
  const apiIds = [...new Set([...requiredComponents, ...relatedComponentIds.filter(id => approved.some(item => item.id === id))])]
  const componentApi = apiIds.flatMap(id => approved.filter(item => item.id === id))
  if (componentApi.length !== apiIds.length ||
      componentApi.some(item => typeof item.runtimeExport !== 'string' || !Array.isArray(item.props))) throw sourceUnavailable()
  const patternIds = [...new Set([...template.patternIds, ...(strings(policy?.patternIds) ? policy.patternIds : [])])]
  const patterns = patternIds.flatMap(id => availablePatterns.filter(item => item.id === id))
  if (patterns.length !== patternIds.length) throw sourceUnavailable()
  return {
    scene: { id: selection.scene, version: template.templateVersion, variant: selection.variant, state: selection.state,...(selection.structure?{structure:selection.structure}:{}), template, patterns, ...(Array.isArray(template.implementationRules) ? { implementationRules: template.implementationRules } : {}) },
    ...(policy ? { coverage: { scope: 'scene', selectedLayout: { scene: selection.scene, variant: selection.variant, state: selection.state }, patternIds, relatedComponentIds, missingComponentApis: relatedComponentIds.filter(id => !componentApi.some(item => item.id === id && Array.isArray(item.props) && item.props.length)) }, componentRecipes: componentApi.map(item => ({ id: item.id, recipe: item.recipe })) } : {}),
    requiredComponents,
    approvedComponents: approved.map(({ id, name, runtimeExport }) => ({ id, name, runtimeExport })),
    componentApi,
  }
}

function withChecksum<S extends object, T extends object>(selection: Selection, source: S, data: T) {
  const checksum = 'sha256:' + createHash('sha256').update(canonicalJson({ source, ...data })).digest('hex')
  if (selection.checksum !== null && selection.checksum !== checksum) {
    throw new DraftResourceError('SCENE_SOURCE_CHANGED', '本次场景资料已变化，请在项目场景页重新准备 AI 资料。')
  }
  return { source: { ...source, checksum }, ...data }
}

export function draftSceneHandoff(selection: Selection, project: ProjectConfig, saved: ProjectThemeSettings, themeRevision: number, layoutRevision: number, reference?: DesignMarkdownReference, projectLayout?: ProjectLayoutDraft) {
  const template = templateAssets.find(item => item.id === selection.scene && item.platforms.includes(project.platform) && item.status !== 'draft')
  if (!template) throw new DraftResourceError('SCENE_UNAVAILABLE', '当前项目平台没有此场景。', 404)
  const patterns = patternAssets.filter(item => item.platforms.includes(project.platform) && item.status === 'stable')
  const approved = project.componentIds.flatMap(id => {
    const component = getRuntimeComponent(id)
    const compatibilityExports=captureComponentCompatibility(id,apiData as Record<string,unknown[]>)
    return component ? [{ ...component, recipe: getDesktopComponentBinding(id), props: (apiData as Record<string, unknown[]>)[component.runtimeExport],...(compatibilityExports.length?{compatibilityExports}:{}) }] : []
  })
  const content = sharedSourceApi(sceneContent(selection, { ...template }, patterns.map(item => ({ ...item })), approved, record(SCENE_CAPTURE_POLICY[selection.scene as keyof typeof SCENE_CAPTURE_POLICY]) ?? {}),selection,layoutSources as CapturedSceneLayouts,approved)
  const implementationRules = scenarioRecoveryRules(template.id)
  const scene = { ...content.scene, ...(implementationRules?{implementationRules}:{}), planningGuidance:layoutPlanningGuidance() }
  const tokens = projectPreviewVariables(saved, resolveProjectTheme(project))
  const css = `:root {\n${Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`).join('\n')}\n}`
  const source = { kind: 'workspace-saved-draft', project: projectIdentity(project), version: selection.version, themeRevision, layoutRevision, runtimeBuildId: runtimeBuild.buildId }
  return withChecksum(selection, source, { ...content, scene, ...(captureProjectShell(project.id,selection.version,projectLayout,selection.scene,selection.pageId,projectLayout?projectNavigationSource(projectLayout.layouts,reference):null)?{projectShell:captureProjectShell(project.id,selection.version,projectLayout,selection.scene,selection.pageId,projectLayout?projectNavigationSource(projectLayout.layouts,reference):null)}:{}), layoutArtifact:selectSceneLayout(layoutSources as unknown as CapturedSceneLayouts,selection.scene,selection.variant,selection.state,approved.map(item=>item.runtimeExport),selection.layoutSource,selection.structure), ...pageSelection(selection,projectLayout,pageLayoutSources as Record<string,SceneLayoutSource>,approved,layoutSources as unknown as CapturedSceneLayouts), ...(reference ? { projectReference: captureProjectReference(reference) } : {}), coverage: { ...content.coverage, referenceStatus: reference ? 'present' : 'missing' }, ...(projectLayout ? { projectLayout, layoutGuidance: PROJECT_LAYOUT_GUIDANCE } : {}), theme: { tokens, css }, executablePackage: { status: 'draft-runtime-reference' } })
}

function capturedSelection(template: RecordValue, selection: Selection) {
  // A captured semantic state list does not establish the demo's starting preset.
  const preset = selection.variant !== 'basic' ? selection.variant : selection.state
  if (preset === 'ready') return
  const rules = strings(template.rules) ? template.rules : []
  if (!rules.some(rule => rule.match(/^运行演示\/([\w-]+)(?:\s|[：:])/)?.[1] === preset)) {
    throw new DraftResourceError('SCENE_SELECTION_NOT_CAPTURED', '该冻结版本未明确捕获所选布局或演示起点。请在该版本选择有资料的方案。', 404)
  }
}

export function frozenSceneHandoff(selection: Selection, project: ProjectConfig, snapshot: LocalReleaseSnapshot, packageStatus: () => ProjectDeliveryStatus) {
  const { entry, assets } = snapshot
  const manifest = record(assets['manifest.json'])
  const patterns = record(assets['patterns.json'])
  if(selection.structure!==undefined){
    const preset=selection.variant==='basic'&&selection.state!=='ready'?selection.state:selection.variant
    const captured=(patterns?.layoutSources as CapturedSceneLayouts|undefined)?.[selection.scene]?.[preset]
    if(!captured?.files.some(file=>file.path==='src/examples/SceneLayoutGeometry.tsx'))throw new DraftResourceError('SCENE_NOT_CAPTURED','本冻结版本未捕获此布局几何能力，不使用当前代码补齐。',409)
    if(selection.scene==='template-dashboard'&&['trend-first','compact'].includes(selection.structure)&&!captured.files.some(file=>file.path==='src/examples/DashboardWorkflow.tsx'&&file.content.includes('data-structure=')))throw new DraftResourceError('SCENE_NOT_CAPTURED','本冻结版本未捕获此看板构图，不使用当前代码补齐。',409)
  }
  const template = records(patterns?.templates).find(item => item.id === selection.scene)
  if (!template) throw sceneNotCaptured()
  if (entry.projectId !== project.releaseProjectId || entry.version !== selection.version ||
      manifest?.projectName !== project.id || manifest.status !== 'published' ||
      typeof manifest.componentRuntimeVersion !== 'string') throw sourceUnavailable()
  // Explicit mapped pages have their own captured source and variant contract.
  // pageSelection below validates the exact frozen mapping and runtime exports.
  if (!selection.pageId) capturedSelection(template, selection)
  const approved = records(record(assets['components.json'])?.availableComponents)
  const rawContent = sceneContent(selection, template, records(patterns?.patterns), approved, record(patterns?.capturePolicy) ? record(record(patterns?.capturePolicy)?.[selection.scene]) ?? {} : undefined)
  // Only the new capture format owns shared page structures; old frozen
  // contracts retain their exact captured API payload.
  const content=record(patterns?.pageLayoutSources)?sharedSourceApi(rawContent,selection,(patterns?.layoutSources??{}) as CapturedSceneLayouts,approved):rawContent
  if (selection.scene === 'template-tree') {
    const props = records(content.componentApi.find(item => item.id === 'tree')?.props)
    if (!['selectedKeys', 'expandedKeys', 'onExpandedChange', 'disallowEmptySelection'].every(name => props.some(prop => prop.name === name))) {
      throw new DraftResourceError('SCENE_COMPONENT_CAPABILITY_UNAVAILABLE', '该冻结版本的树组件缺少所需的受控选择或展开能力。', 409)
    }
  }
  const tokens = record(assets['tokens.json'])
  const css = assets['tokens.css']
  if (!tokens || !Object.keys(tokens).length || typeof css !== 'string' ||
      !Object.entries(tokens).every(([key, value]) => key.startsWith('--') && typeof value === 'string')) throw sourceUnavailable()
  const revision = record(record(assets['layout.json'])?.projectLayout)?.revision
  const source = { kind: 'workspace-frozen', project: projectIdentity(project), version: entry.version,
    ...(typeof revision === 'number' ? { layoutRevision: revision } : {}),
    runtimeBuildId: manifest.componentRuntimeVersion, releaseId: entry.releaseId, releaseChecksum: entry.checksum }
  const delivery = packageStatus()
  const artifact = delivery.status === 'ready' ? delivery.artifact : undefined
  const executablePackage = artifact ? {
    status: 'ready', packageName: artifact.packageName, packageVersion: artifact.packageVersion, sha256: artifact.sha256,
  } : { status: 'matching-package-unavailable' }
  const reference = record(record(assets['layout.json'])?.projectReference)
  const projectReference = reference && typeof reference.markdown === 'string' && Number.isSafeInteger(reference.revision)
    ? { markdown: reference.markdown, revision: reference.revision as number, ...(reference.sha256 !== undefined ? { sha256: reference.sha256 as string } : {}) } : undefined
  verifyProjectReference(projectReference)
  const projectLayout = record(record(assets['layout.json'])?.projectLayout)
  const shellRecord=record(record(assets['layout.json'])?.projectShell)
  const capturedShell=shellRecord?{...shellRecord,...(projectLayout?{geometry:resolveProjectPageShell((projectLayout as unknown as ProjectLayoutDraft).layouts,selection.scene,selection.pageId)}:{})}:undefined
  const planningGuidance=capturedLayoutPlanningGuidance(record(assets['layout.json'])?.planningGuidance)
  const capturedRules = assets['ai-rules.md']
  const guidanceIndex = typeof capturedRules === 'string' ? capturedRules.indexOf('## 项目外框与本页继承') : -1
  const layoutGuidance = guidanceIndex >= 0 ? (capturedRules as string).slice(guidanceIndex).trimEnd() : undefined
  return withChecksum(selection, source, { ...content, ...(capturedShell?{projectShell:capturedShell}:{}), ...(planningGuidance?{scene:{...content.scene,planningGuidance}}:{}), ...(record(patterns?.layoutSources)?{layoutArtifact:selectSceneLayout(patterns!.layoutSources as CapturedSceneLayouts,selection.scene,selection.variant,selection.state,approvedRuntimeExports(approved),selection.layoutSource)}:{}), ...(content.coverage ? { coverage: { ...content.coverage, referenceStatus: projectReference ? 'present' : 'missing' } } : {}), ...(projectReference ? { projectReference } : {}), ...(projectLayout ? { projectLayout } : {}), ...(layoutGuidance ? { layoutGuidance } : {}), ...pageSelection(selection,projectLayout as unknown as ProjectLayoutDraft,record(patterns?.pageLayoutSources) as Record<string,SceneLayoutSource> ?? {},approved,(record(patterns?.layoutSources)??{}) as CapturedSceneLayouts), theme: { tokens, css }, executablePackage })
}






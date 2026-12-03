import {captureProjectShell} from '../src/services/project-application-shell'
import {layoutPlanningGuidance,availablePlanningScenes} from '../src/services/layout-planning-guidance'
import { captureProjectReference } from '../src/services/project-design-reference'
import { createHash } from 'node:crypto'
import { patternAssets } from '../src/data/assets/patterns'
import { templateAssets } from '../src/data/assets/templates'
import apiData from '../src/data/generated/runtime-api.json'
import runtimeBuild from '../src/data/generated/runtime-build.json'
import { TABLE_LAYOUT_RULES } from '../src/data/patterns/table-layout'
import { getRuntimeComponent } from '../src/runtime/registry'
import { resolveSceneShell, type ProjectLayoutDraft } from '../src/services/project-layout'
import {resolveProjectPageLayout} from '../src/services/project-page-layout'
import { projectPreviewVariables, type ProjectThemeSettings } from '../src/services/project-theme'
import { canonicalJson } from '../src/services/release-snapshot'
import { resourceRuleGuidance } from '../src/services/resource-rule-guidance'
import { resolveProjectTheme } from '../src/services/theme-resolver'
import type { ProjectConfig } from '../src/types/design-system'
import type { DesignMarkdownReference } from '../src/services/design-markdown-import'

export const DRAFT_LIST_SECTIONS = ['rules', 'components', 'tokens'] as const
export type DraftListSection = (typeof DRAFT_LIST_SECTIONS)[number]
const patternIds = ['pattern-search-filter', 'pattern-table-management', 'pattern-detail-page']
const componentIds = ['input', 'select', 'button', 'table', 'pagination', 'dialog']

export class DraftResourceError extends Error {
  constructor(public code: string, message: string, public status = 409) { super(message) }
}

type LayoutSelection = { draft: ProjectLayoutDraft; page?: string; variant?: string }
const normalizeLabel = (value: string) => value.normalize('NFKC').trim().toLowerCase()

function findLayoutItem<T extends { id: string; name: string }>(items: readonly T[], selector: string) {
  const label = normalizeLabel(selector)
  const exactId = items.find(item => item.id === label)
  if (exactId) return exactId
  const named = items.filter(item => normalizeLabel(item.name) === label)
  return named.length === 1 ? named[0] : undefined
}

function resolveLayout(selection: LayoutSelection) {
  const { draft, page: pageSelector, variant: variantSelector } = selection
  if ((pageSelector !== undefined && (!normalizeLabel(pageSelector) || pageSelector.length > 120)) ||
      (variantSelector !== undefined && (!pageSelector || !normalizeLabel(variantSelector) || variantSelector.length > 120))) {
    throw new DraftResourceError('DRAFT_LAYOUT_SELECTION_INVALID', '请提供有效的页面 ID 或名称。选择变体时必须指定页面。', 400)
  }
  if (!pageSelector) return undefined
  const page = findLayoutItem(draft.layouts.pages, pageSelector)
  if (!page) {
    throw new DraftResourceError('DRAFT_LAYOUT_PAGE_UNAVAILABLE', '当前项目没有匹配的页面。请从项目场景重新选择已有页面。', 404)
  }
  const variant = variantSelector ? findLayoutItem(page.variants, variantSelector) : page.variants[0]
  if (!variant) {
    throw new DraftResourceError('DRAFT_LAYOUT_VARIANT_UNAVAILABLE', '所选页面没有这个布局变体。请重新打开页面预览，选择可用布局。', 404)
  }
  const binding=draft.layouts.pageBindings?.find(b=>b.pageId===page.id&&b.variant===variant.id&&b.layoutId==='resource-list')
  const resolved=binding?resolveProjectPageLayout(draft.layouts,page.id,'template-list',variant.id):undefined
  return { shell: resolved?.shell??resolveSceneShell(draft.layouts, page.id), page: { id: page.id, name: page.name }, variant }
}

export function buildDraftResourceList(project: ProjectConfig, saved: ProjectThemeSettings, themeRevision: number, include: ReadonlySet<DraftListSection>, layoutSelection?: LayoutSelection, projectReference?: DesignMarkdownReference) {
  const layout = layoutSelection && resolveLayout(layoutSelection)
  const tableView = layout?.variant.view !== 'cards'
  const applicablePatterns = tableView ? patternIds : patternIds.filter(id => id !== 'pattern-table-management')
  const template = templateAssets.find(item => item.id === 'template-list' && item.status === 'stable' && item.platforms.includes(project.platform))
  const patterns = applicablePatterns.map(id => patternAssets.find(item => item.id === id && item.status === 'stable' && item.platforms.includes(project.platform)))
  if (!template || patterns.some(item => !item)) throw new DraftResourceError('DRAFT_SCENE_UNAVAILABLE', '当前项目平台没有可用的列表、筛选或只读详情规则。')

  const approvedComponents = project.componentIds.flatMap(id => {
    const component = getRuntimeComponent(id)
    return component ? [{ id, name: component.name, runtimeExport: component.runtimeExport }] : []
  })
  const requestedComponents = tableView ? [...componentIds] : componentIds.filter(id => id !== 'table')
  if (layout) requestedComponents.push('empty')
  const selected = requestedComponents.map(id => approvedComponents.find(component => component.id === id))
  const missing = requestedComponents.filter((_, index) => !selected[index])
  if (missing.length) throw new DraftResourceError('DRAFT_COMPONENT_NOT_APPROVED', `当前项目缺少列表任务所需组件：${missing.join('、')}。请在项目组件范围确认准入。`)
  const required = selected.filter(component => component !== undefined)
  const componentApi = required.map(component => ({ ...component, props: (apiData as Record<string, unknown[]>)[component.runtimeExport] }))
  if (include.has('components') && componentApi.some(component => !component.props?.length)) throw new DraftResourceError('DRAFT_COMPONENT_API_UNAVAILABLE', '当前运行时缺少所需组件的 API 资料。')

  const tokens = projectPreviewVariables(saved, resolveProjectTheme(project))
  const css = `:root {\n${Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`).join('\n')}\n}`
  const rules = {
    guidance: resourceRuleGuidance.filter(rule => ['R01', 'R03', 'R08', 'R09', 'R10', 'R11', 'R12', 'R13'].includes(rule.citation) || (tableView && rule.citation === 'R02')),
    ...(tableView ? { tableLayout: TABLE_LAYOUT_RULES } : {}),
    patterns: patterns.flatMap(item => item && item.id !== 'pattern-table-management' ? [{ id: item.id, rules: item.rules }] : []),
  }
  const scene = {
    id: template.id,
    version: template.templateVersion,
    source: 'workspace-current-scenario',
    planningGuidance: layoutPlanningGuidance(),
    availableScenes: availablePlanningScenes(project),
    template: {
      name: layout?.page.name ?? '列表',
      variant: layout?.variant.id ?? 'basic',
      intent: template.intent,
      slots: tableView ? template.slots : template.slots.map(slot => slot.id === 'table' ? { ...slot, id: 'cards', label: '结果卡片', accepts: ['cards'] } : slot),
      dataContract: template.dataContract,
      states: template.necessaryStates, accessibility: template.accessibility,
      actions: template.actions.filter(action => action.id === 'search' || action.id === 'reset'),
    },
    patterns: patterns.flatMap(item => item ? [{ id: item.id, name: item.name, steps: item.steps, states: item.necessaryStates }] : []),
    ...(layout ? { layout } : {}),
    ...(!layout && layoutSelection ? {
      availableLayouts: layoutSelection.draft.layouts.pages.map(({ id, name, variants }) => ({
        id, name, variants: variants.map(variant => ({ id: variant.id, name: variant.name })),
      })),
    } : {}),
  }
  const projectIdentity = { id: project.id, name: project.name, releaseProjectId: project.releaseProjectId }
  const scope = { project: projectIdentity, themeRevision, runtimeBuildId: runtimeBuild.buildId, ...(layoutSelection ? { layoutRevision: layoutSelection.draft.revision } : {}) }
  const shellCapture=captureProjectShell(project.id,'draft',layoutSelection?.draft)
  const reference = { ...(shellCapture?{projectShell:shellCapture}:{}), ...(projectReference ? { projectReference: captureProjectReference(projectReference) } : {}), ...(layoutSelection ? { projectLayout: layoutSelection.draft } : {}), coverage: { scope: 'list-reference', selectedLayout: layout ? { page: layout.page.id, variant: layout.variant.id } : null, referenceStatus: projectReference ? 'present' : 'missing', patternIds: applicablePatterns, relatedComponentIds: requestedComponents, missingComponentApis: [] as string[] } }
  const checksum = `sha256:${createHash('sha256').update(canonicalJson({ ...scope, tokens, scene, rules, approvedComponents, componentApi, ...reference })).digest('hex')}`
  return {
    source: { kind: 'workspace-saved-draft', ...scope, version: 'draft', checksum },
    scene: { ...scene, ...(include.has('rules') ? { rules } : {}) },
    requiredComponents: required.map(component => component.runtimeExport),
    approvedComponents,
    ...reference,

    ...(include.has('components') ? { componentApi } : {}),
    ...(include.has('tokens') ? { theme: { tokens, css } } : {}),
    executablePackage: { status: 'draft-runtime-reference' },
  }
}

export type DraftResourceList = ReturnType<typeof buildDraftResourceList>




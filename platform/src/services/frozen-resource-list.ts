import type { ProjectConfig } from '../types/design-system'
import type { ReleaseAssetName, ReleaseCatalogEntry } from './release-catalog'

const required = ['DSInput', 'DSSelect', 'DSButton', 'DSTable', 'DSPagination', 'DSDialog'] as const
type ApprovedComponent = { id: string; name: string; runtimeExport: string; implemented?: boolean; props?: unknown[] }
type Identity = { projectId: string; releaseVersion: string }
type Manifest = Identity & {
  schemaVersion: string; status: string; checksum: string
  availableComponents: ApprovedComponent[]
  artifactFiles: { path: string }[]
  patternPack?: { patternId: string; status: string; checksum: string }
}
type CapturedList = Identity & {
  patternId: 'query-list'; patternVersion: string; status: 'confirmed'; checksum: string
  resolvedLayout: {
    sectionGap: number; pageContentMaxWidth: number; pagePaddingX: number; pagePaddingY: number
    contentContainerMode: string; contentPadding: number
  }
  resolvedFilter: {
    columns: number; columnGap: number; rowGap: number; padding: number; fieldMinWidth: number; fieldMaxWidth: number
    actionPlacement: string; actionAlignment: string; collapsible: boolean; backgroundRole: string
  }
  resolvedResults: {
    minTableWidth: number; paginationAlignment: string; paginationGap: number; tableGap: number; backgroundRole: string; padding: number
  }
  responsiveRules: { breakpoints: { tablet: number }; tablet: { filterColumns: number } }
  slotMapping: unknown[]
  composes: string[]
}
export type FrozenListSection = 'rules' | 'components' | 'tokens'

export class FrozenResourceListError extends Error {
  constructor(public code: string, message: string, public details?: unknown) { super(message) }
}

export function isCapturedQueryList(asset: unknown, projectId: string, version: string): asset is CapturedList {
  if (!asset || typeof asset !== 'object') return false
  const item = asset as Partial<CapturedList>
  return item.projectId === projectId && item.releaseVersion === version && item.patternId === 'query-list' &&
    item.status === 'confirmed' && !!item.patternVersion && !!item.checksum &&
    !!item.resolvedLayout && !!item.resolvedFilter && !!item.resolvedResults && !!item.responsiveRules
}

export function hasApprovedFrozenQueryList(asset: unknown, manifest: unknown, release: ReleaseCatalogEntry) {
  if (!isCapturedQueryList(asset, release.projectId, release.version) || !manifest || typeof manifest !== 'object') return false
  const entry = manifest as Partial<Manifest>
  const components = entry.availableComponents
  return entry.projectId === release.projectId && entry.releaseVersion === release.version &&
    entry.status === 'published' && entry.checksum === release.checksum &&
    entry.patternPack?.patternId === asset.patternId && entry.patternPack.status === asset.status &&
    entry.patternPack.checksum === asset.checksum &&
    Array.isArray(components) && required.every(name => components.some(component => component?.runtimeExport === name))
}

/** Use the original Query List capture in the website and the bundled MCP reader. */
export async function readFrozenResourceList(
  project: Pick<ProjectConfig, 'id' | 'name' | 'releaseProjectId'>,
  release: ReleaseCatalogEntry,
  load: (name: ReleaseAssetName) => Promise<unknown>,
  include: ReadonlySet<FrozenListSection>,
) {
  function verifyIdentity<T extends Identity>(document: T) {
    if (document?.projectId !== release.projectId || document.releaseVersion !== release.version || release.projectId !== project.releaseProjectId) {
      throw new FrozenResourceListError('ASSET_IDENTITY_MISMATCH', '冻结文件的项目或版本与目录不同。')
    }
    return document
  }
  const manifest = verifyIdentity(await load('manifest.json') as Manifest)
  if (manifest.status !== 'published' || manifest.checksum !== release.checksum) {
    throw new FrozenResourceListError('ASSET_IDENTITY_MISMATCH', '冻结清单与目录校验值不同。')
  }
  const missing = required.filter(name => !manifest.availableComponents?.some(component => component.runtimeExport === name))
  if (missing.length) throw new FrozenResourceListError('COMPONENT_NOT_APPROVED', '冻结版本未批准本任务所需组件。', missing)

  async function read<T>(name: ReleaseAssetName) {
    if (!manifest.artifactFiles?.some(file => file.path === name)) {
      throw new FrozenResourceListError('ASSET_UNAVAILABLE', '冻结清单未收录 ' + name)
    }
    return await load(name) as T
  }
  const pattern = await read<unknown>('patterns.json')
  if (!isCapturedQueryList(pattern, release.projectId, release.version) || manifest.patternPack?.checksum !== pattern.checksum ||
      manifest.patternPack.patternId !== pattern.patternId || manifest.patternPack.status !== pattern.status) {
    throw new FrozenResourceListError('SCENE_UNAVAILABLE', '此冻结版本没有已确认的 Query List 合同。')
  }
  const components = include.has('components') ? verifyIdentity(await read<Identity & { availableComponents: ApprovedComponent[] }>('components.json')) : undefined
  if (components) {
    const absent = required.filter(name => !components.availableComponents?.some(component => component.runtimeExport === name && component.implemented === true))
    if (absent.length) throw new FrozenResourceListError('COMPONENT_NOT_APPROVED', '冻结组件资料缺少已实现的任务 API。', absent)
  }
  const tokens = include.has('tokens') ? verifyIdentity(await read<Identity & Record<string, unknown>>('tokens.json')) : undefined
  const css = include.has('tokens') ? await read<string>('tokens.css') : undefined
  const prose = include.has('rules') ? await read<string>('ai-rules.md') : undefined
  const rules = prose?.split(/\r?\n/).find(line => line.includes('查询列表页（Query List'))
  if (include.has('rules') && !rules) throw new FrozenResourceListError('SCENE_UNAVAILABLE', '本版 AI 规则缺少 Query List 条目。')

  return {
    source: {
      kind: 'bundled-public-frozen', project: { id: project.id, name: project.name, releaseProjectId: release.projectId },
      version: release.version, releaseId: release.releaseId, checksum: release.checksum, format: manifest.schemaVersion,
    },
    scene: {
      id: pattern.patternId, version: pattern.patternVersion, checksum: pattern.checksum, layout: pattern.resolvedLayout,
      filter: pattern.resolvedFilter, results: pattern.resolvedResults, responsive: pattern.responsiveRules,
      slots: pattern.slotMapping, composes: pattern.composes, rules,
    },
    requiredComponents: required,
    approvedComponents: manifest.availableComponents.map(({ id, name, runtimeExport }) => ({ id, name, runtimeExport })),
    componentApi: components?.availableComponents.filter(component => required.some(name => name === component.runtimeExport)),
    theme: tokens && css !== undefined ? { tokens, css } : undefined,
    executablePackage: { status: 'unavailable-in-bundled-source' },
  }
}

export type FrozenResourceList = Awaited<ReturnType<typeof readFrozenResourceList>>

export function frozenResourceListHandoff(contract: FrozenResourceList) {
  const { source, scene, requiredComponents, approvedComponents, componentApi, theme } = contract
  const call = {
    name: 'resolve_resource_list',
    arguments: { project: source.project.id, version: source.version, include: ['rules', 'components', 'tokens'] },
  }
  const markdown = [
    '# 资源列表 · 冻结场景 MD', '',
    `- 项目 ID：${source.project.id}`,
    `- 版本：${source.version}`,
    `- 发布记录：${source.releaseId}`,
    `- 发布校验值：${source.checksum}`,
    `- 场景：${scene.id} / ${scene.version}`,
    `- 场景校验值：${scene.checksum}`, '',
    '## 同版规则', '', scene.rules ?? '', '',
    '此版本使用其捕获的查询列表布局。以下调用绑定同一冻结版本。组件包状态请查看该版本的交付记录。', '',
    '```json', JSON.stringify(call, null, 2), '```', '',
    '```json', JSON.stringify({ source, scene, requiredComponents, approvedComponents, componentApi, theme }, null, 2), '```',
  ].join('\n')
  return { call, markdown }
}

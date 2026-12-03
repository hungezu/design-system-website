import { Search, X } from 'lucide-react'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom'
import { DSButton } from '../design-system/primitives/Button/DSButton'
import { PageHeader } from '../components/PageHeader'
import { semanticTokens } from '../data/global/semantic-tokens'
import { COMPONENT_CATALOG } from '../design-system/component-catalog'
import { componentAssets } from '../data/assets/components'
import { iconAssets } from '../data/assets/icons'
import { patternAssets } from '../data/assets/patterns'
import { templateAssets } from '../data/assets/templates'
import { pageScenarios } from '../data/task-content'
import { contextualAssetDestination } from '../services/asset-navigation'
import { projectCanAccessIcon } from '../services/icon-pack'
import { getProject } from '../data/projects'
import { useAccess } from '../app/access-context'
import { useSearchProjectComponents } from '../services/use-search-project-components'
import { isDraftVersion } from '../services/release-catalog'
import { unapprovedSceneComponents } from '../services/scene-approval'
import { armSearchReturn, clearSearchReturn, restoreSearchReturn, searchReturnFor, watchSearchReturn } from '../services/search-return'

interface SearchItem { id: string; name: string; description: string; type: string; to: string; aliases: string[] }
const uniqueIconAssets = iconAssets.filter((icon, index, list) => list.findIndex(item => item.tags?.[1] === icon.tags?.[1]) === index)
// Business names already displayed by the real workflows, not fuzzy synonyms.
const sceneAliases: Record<string, string[]> = { 'template-list': ['资源列表'], 'template-detail': ['资源详情'] }
const componentAliases: Record<string, string[]> = { input: ['输入框', '文本输入'], select: ['选择器', '下拉选择'], dialog: ['弹窗', '对话框'], drawer: ['抽屉', '侧边面板'], table: ['表格', '数据列表'], button: ['按钮', '操作'] }

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function Highlight({ text, query }: { text: string; query: string }) {
  const terms = [...new Set(query.trim().split(/\s+/).filter(Boolean))]
  if (!terms.length) return text
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi')
  const parts = text.split(pattern)
  if (parts.length <= 1) return text
  const lowerTerms = new Set(terms.map(term => term.toLowerCase()))
  return <>{parts.map((part, index) => lowerTerms.has(part.toLowerCase()) ? <mark key={index}>{part}</mark> : part)}</>
}

export function SearchResults() {
  const [params] = useSearchParams()
  const location = useLocation(), navigate = useNavigate(), navigationType = useNavigationType()
  const root = useRef<HTMLDivElement>(null)
  const query = params.get('q') ?? ''
  const scope = params.get('scope') ?? 'all'
  const requestedProjectId = params.get('project') ?? ''
  const version = params.get('version') ?? 'draft'
  const { visibleProjectIds, user } = useAccess()
  const scopedProject = visibleProjectIds.includes(requestedProjectId) ? getProject(requestedProjectId) : undefined
  const space = params.get('space') === 'project' ? 'project' : 'public'
  const searchesScenes = ['all', '场景方案', '页面模板', '交互模式'].includes(scope)
  const availability = useSearchProjectComponents(scopedProject, version, space === 'project', user.id, searchesScenes)
  const error = space === 'project' ? !scopedProject ? '目标项目不存在或无权访问。请选择团队公共资源或其他可访问的项目。' : availability.error : undefined
  const loading = space === 'project' && availability.loading
  const [input, setInput] = useState(query)
  const entry = useMemo(() => ({ account: user.id, key: location.key, pathname: location.pathname, search: location.search, hash: location.hash, state: location.state }), [user.id, location])
  useEffect(() => { setInput(query) }, [query])
  useEffect(() => {
    const origin = navigationType === 'POP' ? searchReturnFor(entry) : null
    if (!origin) { clearSearchReturn(); return }
    return watchSearchReturn(origin)
  }, [entry, navigationType])
  useEffect(() => {
    const origin = navigationType === 'POP' ? searchReturnFor(entry) : null
    if (!origin || loading || error || !root.current) return
    return restoreSearchReturn(root.current, entry, origin)
  }, [entry, navigationType, loading, error, availability.episode])
  const items = useMemo<SearchItem[]>(() => {
    if (space === 'project' && (!scopedProject || !availability.componentIds || error)) return []
    const allowed = space === 'project' ? new Set(availability.componentIds) : null
    const frozen = space === 'project' && !isDraftVersion(version)
    const sceneTemplates = pageScenarios.flatMap(scene => {
      const template = templateAssets.find(asset => asset.id === scene.template)
      if (!template) return []
      if (frozen && !availability.capturedScenes?.has(template.id)) return []
      if (scopedProject && space === 'project' && !frozen &&
          (!template.platforms.includes(scopedProject.platform) || unapprovedSceneComponents(template.requiredComponents, availability.componentIds ?? []).length)) return []
      return [template]
    })
    return [
    ...semanticTokens.map((item) => ({ id: item.id, name: item.name, description: item.description, type: '设计基础', to: contextualAssetDestination({ type: 'token', id: item.id }, space === 'project' ? scopedProject?.id : undefined, version), aliases: [item.id, item.group] })),
    ...(!frozen ? uniqueIconAssets.filter(item => space !== 'project' || !scopedProject || projectCanAccessIcon(scopedProject.id, item.id)).map((item) => ({ id: item.id, name: `${item.name}图标`, description: item.description || item.semantic, type: '设计基础', to: contextualAssetDestination({ type: 'icon', id: item.id }, space === 'project' ? scopedProject?.id : undefined, version), aliases: [item.id, ...(item.tags ?? [])] })) : []),
    ...COMPONENT_CATALOG.filter(item => !allowed || allowed.has(item.componentId)).map((item) => { const asset = componentAssets.find((entry) => entry.id === item.componentId || entry.id === `component-${item.componentId}`); return { id: item.componentId, name: asset?.name ?? `${item.runtimeExport.replace(/^DS/, '')} 组件`, description: asset?.description ?? `${item.group}组件`, type: '组件', to: contextualAssetDestination({ type: 'component', id: item.componentId }, space === 'project' ? scopedProject?.id : undefined, version), aliases: [item.runtimeExport, item.componentId, item.group, ...(componentAliases[item.componentId] ?? []), ...(asset?.tags ?? [])] } }),
    ...patternAssets.filter(item => !frozen || availability.capturedPatterns?.has(item.id)).map((item) => ({ id: item.id, name: item.name, description: item.description, type: '交互模式', to: contextualAssetDestination(item, space === 'project' ? scopedProject?.id : undefined, version), aliases: item.tags ?? [] })),
    ...sceneTemplates.map((item) => {
      const legacy = availability.legacyQueryList && item.id === 'template-list'
      return { id: item.id, name: legacy ? '资源列表' : item.name, description: legacy ? '使用此版本捕获的查询、筛选和分页布局。' : item.description, type: '页面模板', to: contextualAssetDestination(item, space === 'project' ? scopedProject?.id : undefined, version), aliases: legacy ? ['Query List', '列表', '筛选', '分页'] : [...(item.tags ?? []), ...(sceneAliases[item.id] ?? []), pageScenarios.find(scene => scene.template === item.id)?.name ?? '', item.name.replace(/\s+/g, '')] }
    }),
  ]}, [scopedProject, space, version, availability.componentIds, availability.capturedScenes, availability.capturedPatterns, availability.legacyQueryList, error])
  const queryTerms = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query])
  const matches = items.filter((item) => {
    const scopeMatched = scope === 'all' || item.type === scope || (scope === '场景方案' && ['交互模式', '页面模板'].includes(item.type))
    if (!scopeMatched) return false
    if (!queryTerms.length) return true
    const haystack = `${item.name} ${item.description} ${item.id} ${item.aliases.join(' ')}`.toLowerCase()
    return queryTerms.every(term => haystack.includes(term))
  })
  const changeParams = (next: URLSearchParams) => { clearSearchReturn(); navigate({ pathname: location.pathname, search: next.size ? '?' + next : '', hash: location.hash }, { state: location.state }) }
  const submit = (event: FormEvent) => { event.preventDefault(); const next = new URLSearchParams(params); if (input.trim()) next.set('q', input.trim()); else next.delete('q'); changeParams(next) }
  const updateScope = (value: string) => { const next = new URLSearchParams(params); if (value === 'all') next.delete('scope'); else next.set('scope', value); changeParams(next) }
  const updateSpace = (value: 'public' | 'project') => { const next = new URLSearchParams(params); next.set('space', value); changeParams(next) }
  return <div className="page search-page" ref={root}>
    <PageHeader title="全站搜索" description="搜索设计基础、组件与场景方案。" />
    <form className="asset-search" onSubmit={submit}><Search size={20} /><input aria-label="搜索关键词" value={input} onChange={(event) => setInput(event.target.value)} placeholder="输入中文名称、英文名称或标识" />{input && <button type="button" className="text-action" onClick={() => { const next = new URLSearchParams(params); next.delete('q'); setInput(''); changeParams(next) }}><X size={15} />清除</button>}<DSButton type="submit" variant="primary">搜索</DSButton></form>
    {(scopedProject || space === 'project') && <div className="category-filter" aria-label="资源空间"><button aria-pressed={space === 'public'} onClick={() => updateSpace('public')}>团队公共资源</button>{scopedProject && <button aria-pressed={space === 'project'} onClick={() => updateSpace('project')}>{scopedProject.shortName}项目资源 · {version === 'draft' ? '草稿' : `v${version}`}</button>}</div>}
    <div className="category-filter" aria-label="资源类型">{['all', '设计基础', '组件', '场景方案'].map((item) => <button key={item} aria-pressed={scope === item || item === '场景方案' && ['交互模式','页面模板'].includes(scope)} onClick={() => updateScope(item)}>{item === 'all' ? '全部' : item}</button>)}</div>
    {loading ? <p role="status">正在读取项目 v{version} 的搜索范围…</p> : error ? <div className="empty-state" role="alert"><h2>项目资源暂时无法搜索</h2><p>{error}</p>{scopedProject && <button type="button" className="text-action" onClick={availability.retry}>重新加载搜索范围</button>}</div> : <>
      <p className="search-result-count">{space === 'project' && scopedProject ? `${scopedProject.shortName}项目 · ${version === 'draft' ? '当前草稿' : `v${version}`} · ` : '团队公共资源 · '}找到 {matches.length} 项结果</p>
      {matches.length ? <div className="search-results">{matches.map((item,index) => <Link to={item.to} state={location.state} key={`${item.type}-${item.id}`} data-search-resource={`${item.type}:${item.id}`} onClick={event => { if (!event.currentTarget.target || event.currentTarget.target === '_self') armSearchReturn(entry, `${item.type}:${item.id}`, index, item.to, event) }}><span>{item.type}</span><strong><Highlight text={item.name} query={query} /></strong><p><Highlight text={item.description} query={query} /></p></Link>)}</div> : <div className="empty-state"><Search size={28} /><h2>没有找到匹配内容</h2><p>可尝试“输入框 / Input”“弹窗 / Dialog”等中文或英文关键词。</p></div>}
    </>}
  </div>
}

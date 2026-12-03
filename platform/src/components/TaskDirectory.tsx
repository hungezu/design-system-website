import {ArrowRight} from 'lucide-react'
import {ThumbnailImage} from './ComponentThumbnail'
import {taskThumbnailMap} from '../data/task-thumbnail-map'
import './ComponentIndex.css'
import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTaskContent } from '../services/use-task-content'
import { templateChoice } from '../services/template-selection'
import { captureTaskDirectoryVisit, clearTaskDirectoryReturn, taskDirectoryOrigin, taskDirectoryReturning } from '../services/task-directory-navigation'
import { PageHeader } from './PageHeader'
import { AppSelect } from './AppSelect'
import { DSSearchField } from '../runtime'
import { pageScenarios, scenarioParents } from '../data/task-content'
import './TaskDirectory.css'
const scenarioDescriptions: Record<string, string> = {
  'template-tree': '选择分类，查询节点资源，查看或编辑后保留上下文返回。',
  'template-list': '查询、筛选和分页查看记录，按需使用高级筛选、多级表头或批量操作。',
  'template-form': '按业务分组填写字段，处理校验、提交与失败恢复。',
  'template-detail': '查看对象与关联资源，执行有上下文的操作。',
}
const stateIds = new Set(['pattern-empty-state', 'pattern-loading', 'pattern-error', 'pattern-permission-denied'])
export function TaskDirectory() {
  const content = useTaskContent(), location = useLocation(), navigate=useNavigate(), { projectId } = useParams(), [params] = useSearchParams(), root = useRef<HTMLDivElement>(null)
  const query = params.get('q') ?? '', dimension = params.get('task-view') ?? 'all'
  const validDimension=['all','structure','interaction','state'].includes(dimension)
  const archivalDimensions = content.historical && !content.legacyQueryList && !content.hasTaskGuidance && !content.rulesLoading
  useEffect(() => {
    // The shared search primitive exposes the accessible label but no placeholder prop.
    // Keep the user's hidden-label choice and add a native visual hint in this directory only.
    const input=root.current?.querySelector<HTMLInputElement>('.task-directory-tools input[type="search"]')
    if(input)input.placeholder=archivalDimensions?'搜索任务':'搜索场景'
  }, [archivalDimensions])
  const prefix = projectId ? `/projects/${encodeURIComponent(projectId)}` : ''
  const scenarios = pageScenarios.flatMap(task => content.templates.filter(asset => asset.id === task.template))
  const entries = [
    ...(content.legacyQueryList ? [{
      id: 'template-list', title: '资源列表', name: 'Query List', description: '使用此版本捕获的查询、筛选和分页布局。',
      kind: 'templates', dimension: 'structure', tags: ['列表', '筛选', '分页'],
    }] : []),
    ...(archivalDimensions ? content.templates : scenarios).map(asset => ({
      ...asset,
      dimension: 'structure',
      kind: 'templates',
      title: content.historical && !content.hasTaskGuidance ? asset.name : pageScenarios.find(task => task.template === asset.id)?.name ?? asset.name,
      description: content.historical && !content.hasTaskGuidance ? asset.description : scenarioDescriptions[asset.id] ?? asset.description,
    })),
    ...(archivalDimensions ? content.patterns : []).map(asset => ({
      ...asset, dimension: stateIds.has(asset.id) ? 'state' : 'interaction', kind: 'patterns', title: asset.name,
    })),
  ]
  const filtered = entries.filter(item => {
    if (archivalDimensions && dimension !== 'all' && dimension !== item.dimension) return false
    const capturedTemplate = content.historical && !archivalDimensions ? scenarios.find(template => template.id === item.id) : undefined
    const related = content.patterns.filter(pattern => content.historical
      ? capturedTemplate?.patternIds?.includes(pattern.id)
      : scenarioParents(pattern.id, scenarios).some(task => task.template === item.id))
    const keywords = related.flatMap(pattern => [pattern.name, pattern.id, ...(pattern.tags ?? [])])
    const layoutLabels = content.historical ? [] : templateChoice(item.id)?.layouts.map(layout => layout.label) ?? []
    const searchText = [item.title, item.name, item.id, item.description, ...(item.tags ?? []), ...keywords, ...layoutLabels].join(' ')
    return searchText.toLowerCase().includes(query.trim().toLowerCase())
  })
  useEffect(() => {
    const origin = taskDirectoryReturning(location)
    if (!origin || !content.ready || content.error) return
    const frame = requestAnimationFrame(() => {
      if (!root.current?.isConnected || document.querySelector('[role="dialog"],[role="alertdialog"]')) return
      const target = document.getElementById(origin.trigger)
      clearTaskDirectoryReturn()
      if (document.activeElement && document.activeElement !== document.body) return
      target?.focus({ preventScroll: true }); window.scrollTo({ top: origin.top, left: origin.left, behavior: 'auto' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location, content.ready, content.error])
  const replaceParams=(next:URLSearchParams)=>navigate({pathname:location.pathname,search:next.size?'?'+next:'',hash:location.hash},{replace:true,state:location.state})
  const update = (key: string, value: string) => { const next = new URLSearchParams(params); if (!value || (key === 'task-view' && value === 'all')) next.delete(key); else next.set(key, value); replaceParams(next) }
  return <div className="page task-directory" ref={root}>
    <PageHeader title="场景方案" />
    {!projectId && <p><Link to="/templates/system-examples">系统流程示例：结果、身份、设置与空工作区</Link></p>}
    
    {archivalDimensions && content.ready && <p className="task-source-note">本版本未提供场景整合说明，以下为该版本已有内容。</p>}
    <div className={archivalDimensions ? 'task-directory-tools' : 'task-directory-tools task-directory-tools--current'}>
      <DSSearchField label={archivalDimensions ? '查找任务' : '查找场景'} value={query} onChange={value => update('q', value)} />
      {archivalDimensions && <div className="task-directory-dimension">
        <span aria-hidden="true">内容维度</span>
        <AppSelect aria-label="内容维度" value={dimension} onChange={({ target }) => update('task-view', target.value)}>
          {!['all', 'structure', 'interaction', 'state'].includes(dimension) && <option value={dimension} disabled>请求维度不可用</option>}
          <option value="all">全部内容</option>
          <option value="structure">页面结构</option>
          <option value="interaction">可选交互</option>
          <option value="state">状态与恢复</option>
        </AppSelect>
      </div>}
    </div>
    {archivalDimensions&&!validDimension?<div className="empty-state"><h2>请求的内容维度不可用</h2><p role="alert">不支持 task-view={dimension||'（空值）'}</p><button type="button" onClick={()=>update('task-view','all')}>明确查看全部内容</button></div>:!content.ready ? <p role={content.error ? 'alert' : 'status'}>{content.error || '正在读取本版本任务资料…'}</p> : filtered.length ? <div className="task-directory-grid">{filtered.map(item => {
      const next = new URLSearchParams(params); next.delete('scenario'); next.delete('variant');next.delete('node')
      if (!projectId) next.delete('version')
      const to = `${prefix}/${item.kind}/${encodeURIComponent(item.id)}${next.size ? '?' + next : ''}${location.hash}`
      const trigger = 'task-' + item.id, source = taskDirectoryOrigin(location, trigger)
      return <article key={item.id}><Link className="task-directory-card" id={trigger} aria-labelledby={`task-title-${item.id}`} to={to} state={{ ...(location.state ?? {}), taskDirectoryOrigin: source }} onClick={event => { if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { Object.assign(source, taskDirectoryOrigin(location, trigger)); captureTaskDirectoryVisit(source, to) } }}><ThumbnailImage family={taskThumbnailMap[item.id]} className="task-directory-thumbnail"/>{archivalDimensions && <span className="task-directory-kind">{item.dimension === 'structure' ? '页面结构' : item.dimension === 'state' ? '状态与恢复' : '可选交互'}</span>}<div className="task-directory-title"><h2 id={`task-title-${item.id}`}>{item.title}</h2><span className="task-directory-action" aria-hidden="true"><ArrowRight size={22}/></span></div><p>{item.description}</p></Link></article>
    })}</div> : <div className="empty-state"><h2>没有匹配场景</h2><button type="button" onClick={() => { const next = new URLSearchParams(params); next.delete('q'); next.delete('task-view'); replaceParams(next) }}>清除查询与维度</button></div>}
  </div>
}

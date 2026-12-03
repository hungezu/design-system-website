import sceneLayoutSources from '../data/generated/scene-layout-imports.json'
import {hidePublicIdleDemoFeedback} from '../services/scene-demo-feedback'
import {sceneLayoutKey} from '../services/scene-layout-delivery'
import {RUNTIME_COMPONENT_REGISTRY} from '../runtime/registry'
import {resolveSceneLayout} from '../examples/scene-layout-registry'
import {ExperienceSettings} from '../examples/ExperienceSettings'
import type {PageLayoutConfigurationSelection} from '../components/ProjectPageLayoutConfiguration'
import {ProjectPageLayoutConfiguration} from '../components/ProjectPageLayoutConfiguration'
import {resolveSceneStructure} from '../services/template-selection'
import { TaskDirectory } from '../components/TaskDirectory'
import { TaskDirectoryBack } from '../components/TaskDirectoryBack'
import { TaskContentNavigation } from '../components/TaskContentNavigation'
import { ResourceTaskReferences } from '../components/ResourceTaskReferences'
import { Check } from 'lucide-react'
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {useFrozenTreeCapability} from '../services/use-frozen-tree-capability'
import type { WorkflowSnapshot } from '../examples/ResourceWorkflow'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAccess } from '../app/access-context'
import { useProject } from '../app/project-context'
import { AppSelect } from '../components/AppSelect'
import { ComponentCodeBlock } from '../components/ComponentCodeBlock'
import { SceneCompositionExamples } from '../components/SceneCompositionExamples'
import {useTaskContent} from '../services/use-task-content'
import {selectedScenarioMarkdown} from '../services/resource-rule-guidance'
import { ScenarioDocument, ScenarioMaterialDialog } from '../components/ScenarioDocument'
import { ProjectDraftListScene } from '../components/ProjectDraftListScene'
import { ProjectLayoutEditor } from './ProjectLayoutEditor'
import { FrozenResourceListScene } from '../components/FrozenResourceListScene'
import { ProjectSceneHandoff, useProjectSceneHandoff } from '../components/ProjectSceneHandoff'
import { ProjectSceneFrame } from '../components/ProjectSceneFrame'
import { pageScenarios, taskContentGroup } from '../data/task-content'
import { aiChatTemplate } from '../data/assets/ai-chat-template'
import { dashboardTemplate, supportsDashboard } from '../data/assets/dashboard-template'
import { templateAssets } from '../data/assets/templates'
import { PreviewScope } from '../design-system/theme/PreviewScope'
import { appPreviewVariables } from '../design-system/theme/AppThemeScope'
import {ProjectPageBindingChoice} from '../components/ProjectPageBindingChoice'
import {ResolvedProjectPage} from '../components/ResolvedProjectPage'
import { TemplateExample } from '../examples'
import '../examples/scene-workspace.css'
import { DSButton, DSCheckbox } from '../runtime'
import { previewVariablesFromTheme } from '../services/project-theme'
import { isDraftVersion } from '../services/release-catalog'
import { isStaticDemo } from '../services/environment'
import { unapprovedSceneComponents } from '../services/scene-approval'
import { layoutUnavailableReason, parseTemplateVariant, serializeTemplateSelection, stateUnavailableReason, supportsLongTemplateContent, templateChoice, templateStateLabel, type TemplateSelection, type TemplateLayout, type TemplateState } from '../services/template-selection'
import { useFrozenTheme } from '../services/use-frozen-theme'
import { exampleUsage } from '../services/usage-code'
import { relationReturnFor } from '../services/resource-relation-navigation'
import './Templates.a3.css'

export function Templates() {
  const { assetId, projectId } = useParams()
  const { project, projectTheme, theme, release, loadReleaseAsset } = useProject()
  const access = useAccess()
  const [params] = useSearchParams()
  const location = useLocation(), navigate = useNavigate()
  const pageRef = useRef<HTMLDivElement>(null), titleRef = useRef<HTMLHeadingElement>(null)
  const resetFocus = useRef(false)
  const [candidateId, setCandidateId] = useState('')
  const [taskAttachment, setTaskAttachment] = useState<string | null>(null)
  const [pageConfigurationOpen,setPageConfigurationOpen]=useState(false)
  const [pageSessionActive,setPageSessionActive]=useState(false)
  const [frameEditing,setFrameEditing]=useState(false)
  const [pagePreviewSelection,setPagePreviewSelection]=useState<PageLayoutConfigurationSelection|null>(null)
  const receivePagePreview=useCallback((selection:PageLayoutConfigurationSelection|null)=>setPagePreviewSelection(selection),[])
  const [sceneSettingsTarget,setSceneSettingsTarget]=useState<HTMLElement|null>(null)
  const [dashboardSettingsTarget, setDashboardSettingsTarget] = useState<HTMLDivElement | null>(null)
  const [workflowSettingsTarget,setWorkflowSettingsTarget]=useState<HTMLDivElement|null>(null)
  const [live,setLive]=useState<{key:string;snapshot:WorkflowSnapshot}|null>(null)
  const content=useTaskContent()
  const template = assetId ? content.templates.find(item => item.id === assetId) : null
  const choice = templateChoice(assetId ?? '')
  const isProjectScope = Boolean(projectId)
  const requestedVersion = params.get('version') || 'draft'
  const isHistorical = isProjectScope && !isDraftVersion(requestedVersion)
  const dashboard = assetId === dashboardTemplate.id
  const frozen = useFrozenTheme(isHistorical)
  const treeCapability=useFrozenTreeCapability(assetId==='template-tree'&&isHistorical,requestedVersion)
  const requestedVariant = params.get('variant')
  const mappedListVariant=assetId==='template-list'&&params.has('pageId')&&['table','cards'].includes(requestedVariant??'')
  const selection = parseTemplateVariant(assetId ?? '', mappedListVariant?'basic':requestedVariant)
  const variant = selection ? serializeTemplateSelection(assetId!, selection)! : null
  const base = isProjectScope ? '/projects/' + project.id + '/templates' : '/templates'
  const readReady = (access.projectReadState ?? 'ready') === 'ready'
  const catalogTemplate = templateAssets.find(item => item.id === assetId)
  const missingApproved = catalogTemplate && isProjectScope && !isHistorical
    ? unapprovedSceneComponents(catalogTemplate.requiredComponents, project.componentIds)
    : []
  const visibleProjects = readReady ? access.session.projects.filter(item =>
    access.visibleProjectIds.includes(item.id) &&
    (!catalogTemplate || catalogTemplate.platforms.includes(item.platform) &&
      !unapprovedSceneComponents(catalogTemplate.requiredComponents, item.componentIds).length),
  ) : []
  const candidate = visibleProjects.find(item => item.id === candidateId)
  const source = location.state?.templateSource as { pathname?: string; search?: string; hash?: string } | undefined
  const sourceProjectId = source?.pathname?.match(/^\/projects\/([^/]+)\/templates(?:\/[^/]+)?$/)?.[1]
  const canReturn = Boolean(readReady && sourceProjectId && access.visibleProjectIds.includes(sourceProjectId))
  const sourceVersion = new URLSearchParams(source?.search ?? '').get('version') || 'draft'
  const startSource = typeof location.state?.a1ReturnTo === 'string' ? location.state.a1ReturnTo as string : ''
  const startProject = /^\/(?:quick-start)?(?:\?|$)/.test(startSource) ? new URLSearchParams(startSource.split('?')[1] ?? '').get('project') : null
  const canReturnToStart = Boolean(readReady && startProject && access.visibleProjectIds.includes(startProject))
  const sourceLocation = { pathname: location.pathname, search: location.search, hash: location.hash }
  const href = (path: string, search = params) => path + (search.size ? '?' + search : '') + location.hash
  const publicParams = new URLSearchParams(params); publicParams.delete('version')
  const returnParams = new URLSearchParams(params); returnParams.set('version', sourceVersion)
  const frozenBlocked = isHistorical && (frozen.loading || Boolean(frozen.error) || !frozen.style || treeCapability.loading)
  const sceneCapabilityReason = dashboard && isHistorical && frozen.componentIds && !supportsDashboard(frozen.componentIds)
    ? '本版本缺少看板所需的批准组件。'
    : assetId === 'template-tree'
      ? (isProjectScope && !isHistorical && !project.componentIds.includes('tree') ? '当前项目未批准树组件。' : treeCapability.reason)
      : ''
  const compositionReason = selection?.layout === 'grouped-header' && isHistorical && !frozenBlocked && !frozen.supportsTableComposition
    ? frozen.tableCompositionReason || '此冻结版本未提供多级表头所需的表格组合能力。'
    : ''
  const capabilityReason = sceneCapabilityReason || compositionReason
  const unavailable = !selection || Boolean(capabilityReason)
  const projectHandoffScene = isProjectScope && !isStaticDemo &&
    Boolean(template && pageScenarios.some(scene => scene.template === assetId))
  const requestedStructure=params.get('structure')??undefined
  const structure=isHistorical?undefined:resolveSceneStructure(assetId??'',requestedStructure)?.value
  const requestedPageId=params.get('pageId')??undefined
  const handoffSelection = projectHandoffScene && (readReady || access.visibleProjectIds.includes(project.id)) && selection && !frozenBlocked && !unavailable && assetId
    ? { projectId: project.id, releaseProjectId: project.releaseProjectId, version: requestedVersion, scene: assetId, variant: mappedListVariant?requestedVariant as TemplateLayout:selection.layout, state: selection.state,...(requestedStructure&&!requestedPageId?{structure:requestedStructure}:{}),...(requestedPageId?{pageId:requestedPageId}:{}) }
    : null
  const handoff = useProjectSceneHandoff(access.user.id, handoffSelection?{...handoffSelection,...(requestedPageId?{pageId:requestedPageId}:{})}:null)
  const scenePreviewData=handoff.data??handoff.previewData
  const structureArtifact=(sceneLayoutSources as Record<string,Record<string,{imports:{runtimeExports:string[]}}>>)[assetId??'']?.[sceneLayoutKey(selection?.layout??'basic',selection?.state??'ready',structure)]
  const approvedStructureExports=project.componentIds.flatMap(id=>{const item=RUNTIME_COMPONENT_REGISTRY[id as keyof typeof RUNTIME_COMPONENT_REGISTRY];return item?[item.runtimeExport]:[]})
  const missingStructure=isProjectScope&&!isHistorical&&!requestedPageId?structureArtifact?.imports.runtimeExports.filter(name=>!approvedStructureExports.includes(name))??[]:[]
  const previewStyle = handoff.data?.theme.tokens ?? (isHistorical ? frozen.style ?? {} : isProjectScope ? previewVariablesFromTheme(theme, projectTheme) : appPreviewVariables)
  const currentSource = isProjectScope ? project.name + ' / ' + (isHistorical ? 'v' + requestedVersion + ' · 冻结版' : '已保存草稿') : '公共当前基线'
  const previewKey=assetId+'/'+variant+'/'+(isProjectScope?project.id+'/'+requestedVersion:'public')
  const receiveSnapshot=useCallback((snapshot:WorkflowSnapshot)=>setLive({key:previewKey,snapshot}),[previewKey])
  const treeSubmitting=assetId==='template-tree'&&live?.key===previewKey&&live.snapshot.phase==='提交中'
  const canDiscard = (includeLayout = false) => !pageRef.current?.querySelector('.resource-workflow[data-unsaved="true"]' + (includeLayout ? ', [data-layout-unsaved="true"]' : '')) || window.confirm('当前编辑尚未保存，确定切换方案并放弃修改吗？')
  const changeSelection = (nextSelection: TemplateSelection, focusHeading = false) => {
    const nextVariant = serializeTemplateSelection(assetId ?? '', nextSelection)
    if (nextVariant === null || !canDiscard(true)) return
    const next = new URLSearchParams(params)
    if (nextVariant === 'basic') next.delete('variant'); else next.set('variant', nextVariant)
    resetFocus.current = focusHeading
    navigate({ pathname: location.pathname, search: next.size ? '?' + next : '', hash: location.hash }, { replace: true, state: location.state })
  }
  const focusedTask = useRef('')
  useLayoutEffect(()=>{
    const managed=['template-kanban','template-calendar'].includes(assetId??'')||Boolean(requestedPageId)||['wide-reading','narrow-input','conversation-document','filter-results-reader','document-reader','centered','conversation'].includes(requestedVariant??'')
    const root=pageRef.current
    if(!managed||!root)return
    let frame=0
    const measure=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const preview=root.querySelector<HTMLElement>('.template-preview-shell');if(!preview)return;const style=getComputedStyle(preview);const available=Math.max(280,Math.floor(innerHeight-Math.max(72,preview.getBoundingClientRect().top)-Number.parseFloat(style.paddingTop||'0')-Number.parseFloat(style.paddingBottom||'0')-16));const value=available+'px';if(root.style.getPropertyValue('--scene-available-height')!==value)root.style.setProperty('--scene-available-height',value)})}
    const observer=new ResizeObserver(measure);observer.observe(root);window.addEventListener('resize',measure);measure()
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',measure);root.style.removeProperty('--scene-available-height')}
  },[assetId,requestedVariant,requestedPageId,handoff.data,content.ready])
  useLayoutEffect(() => { const task = assetId + '/' + projectId + '/' + requestedVersion; if (!titleRef.current || focusedTask.current === task) return; focusedTask.current = task; if (!relationReturnFor(location)) titleRef.current?.focus({ preventScroll: true }) }, [assetId, projectId, requestedVersion, location, content.ready])
  useLayoutEffect(() => {
    if (resetFocus.current) { resetFocus.current = false; titleRef.current?.focus({ preventScroll: true }) }
  }, [requestedVariant])
  const basic: TemplateSelection = { layout: 'basic', state: 'ready', longContent: false }
  const canRecoverToBasic = variant !== 'basic' && !sceneCapabilityReason &&
    (!isHistorical || (frozen.componentIds && Array.isArray(template?.requiredComponents) &&
      !unapprovedSceneComponents(template.requiredComponents, frozen.componentIds).length))
  const controlSelection = selection ?? basic
  const quickParams = new URLSearchParams({ task: 'assets' })
  if (isProjectScope) { quickParams.set('project', project.id); quickParams.set('version', requestedVersion) }
  else if (canReturn && sourceProjectId) { quickParams.set('project', sourceProjectId); quickParams.set('version', sourceVersion) }
  if (params.has('q')) quickParams.set('q', params.get('q')!)

  if (assetId && (!content.ready || content.error)) return <div className="page route-state"><h1>读取模板资料</h1><p role={content.error?'alert':'status'}>{content.error||'正在读取该版本模板资料…'}</p><Link to={href(base)}>返回页面模板</Link></div>
  if (assetId === 'template-list' && content.legacyQueryList && release) {
    const capturedParams = new URLSearchParams(params)
    for (const key of ['page', 'layoutVariant', 'variant', 'scenario']) capturedParams.delete(key)
    const unsupportedSelection = params.has('page') || params.has('layoutVariant') || params.has('scenario') ||
      (requestedVariant !== null && requestedVariant !== 'basic')
    return <FrozenResourceListScene key={JSON.stringify([project.id, requestedVersion, unsupportedSelection])}
      project={project} release={release} load={loadReleaseAsset} unsupportedSelection={unsupportedSelection}
      capturedHref={href(base + '/template-list', capturedParams)} directoryHref={href(`/projects/${project.id}/patterns`, capturedParams)}/>
  }
  if (assetId && (!template || !choice)) return <div className="page">
    <h1>页面模板不可用</h1>
    <p>{dashboard && isProjectScope ? (isHistorical ? '此冻结版本未收录数据看板。' : '当前项目缺少数据看板所需的批准组件。')
      : missingApproved.length ? '当前项目缺少场景所需的批准组件：' + missingApproved.join('、') + '。'
      : isHistorical && catalogTemplate ? '此冻结版本未收录该场景。' : '该链接无效或模板已被移除。'}</p>
    <Link to={href(base)}>返回页面模板</Link>
    {catalogTemplate && isProjectScope && <Link to={href('/templates/' + catalogTemplate.id, publicParams)}>{dashboard ? '查看公共数据看板' : '查看公共场景'}</Link>}
  </div>
  if (!template || !choice) return <TaskDirectory />

  if (![template.rules,template.requiredComponents,template.necessaryStates,template.slots,template.patternIds].every(Array.isArray)) return <div className="page route-state"><h1>本版本模板资料不完整</h1><p>不会使用当前草稿补齐历史资料。</p><Link to={href(base)}>返回页面模板</Link></div>

  const draftProjectList = template.id === 'template-list' && isProjectScope && !isHistorical && !isStaticDemo
  const boundPage = params.get('page')
  if (template.id === 'template-list' && isHistorical && (params.has('page') || params.has('layoutVariant'))) {
    const scenarioParams = new URLSearchParams(params)
    scenarioParams.delete('page')
    scenarioParams.delete('layoutVariant')
    return <div className="page a3-page template-detail-page">
      <header className="a3-page-header">
        <div><h1>项目列表预览</h1><p>{currentSource}</p></div>
        <div className="a3-document-actions">
          <Link to={href(base + '/template-list', scenarioParams)}>返回项目列表场景</Link>
          <Link to={`/projects/${project.id}/foundations/theme?${new URLSearchParams({ version: requestedVersion })}#project-shell`}>重新选择页面</Link>
        </div>
      </header>
      {boundPage
        ? <ProjectLayoutEditor pageId={boundPage} variantId={params.get('layoutVariant')} />
        : <p role="alert">此冻结版本没有匹配的页面预览。</p>}
    </div>
  }
  if (draftProjectList && (params.has('page') || params.has('layoutVariant'))) {
    const page = params.get('page')
    const layoutVariant = params.get('layoutVariant')
    const scenarioParams = new URLSearchParams(params)
    scenarioParams.delete('page')
    scenarioParams.delete('layoutVariant')
    return <ProjectDraftListScene key={JSON.stringify([project.id, page, layoutVariant])} projectId={project.id}
      page={page} layoutVariant={layoutVariant} scenarioHref={href(base + '/' + template.id, scenarioParams)}/>
  }

  const pageScenario = pageScenarios.find(task => task.template === template.id)
  const currentScene = Boolean(pageScenario) && !isHistorical
  const compactList = pageScenario?.id === 'list' && !isHistorical
  const focusedPreview=!isHistorical&&(['template-kanban','template-calendar'].includes(template.id)||Boolean(requestedPageId)||['wide-reading','narrow-input','conversation-document','filter-results-reader','document-reader','centered','conversation'].includes(requestedVariant??''))
  const aiChat = template.id === aiChatTemplate.id
  const sceneTitle = isHistorical ? choice.title : taskContentGroup(template.id)?.name ?? choice.title
  const documentVersion = isHistorical ? `${project.id} / v${requestedVersion}` : isProjectScope ? `${project.id} / 当前草稿` : '公共当前基线'
  const documentContext = location.pathname + location.search
  const documentFile = `${projectId ?? 'public'}-${isProjectScope ? requestedVersion : 'current'}-${template.id}`
  const getMarkdown = (withTask = false) => isHistorical && !content.prose
    ? undefined
    : selectedScenarioMarkdown(template.id, documentVersion, content.patterns, content.templates, isHistorical ? content.prose : undefined, withTask)
  const markdown = getMarkdown()
  const taskMarkdown = ['template-list', 'template-form'].includes(template.id) ? getMarkdown(true) : undefined
  const includeTask = Boolean(taskMarkdown && taskAttachment === documentContext)
  const exportText = includeTask ? taskMarkdown : markdown
  const demoResponsibility = aiChat
    ? '会话和回复使用本地模拟数据。业务工程负责模型请求、取消、错误恢复、历史保存和权限。'
    : dashboard
      ? '筛选、指标、趋势和明细使用同一份本地合成事件。业务工程负责数据接口、访问权限和指标口径。'
      : '查询、编辑和归档操作只影响本页示例。接入业务时，由业务工程提供数据、权限、校验和回调；网站查看权限与示例中的只读或权限不足状态分别表达。'
  const directoryParams = new URLSearchParams(params)
  directoryParams.delete('variant')
  directoryParams.delete('scenario')
  const scenarioDocument = (!projectHandoffScene || isHistorical) && <ScenarioDocument markdown={markdown} taskMarkdown={taskMarkdown} scope={documentVersion} fileKey={documentFile}
    title={isProjectScope && isHistorical ? '本版通用场景参考' : undefined}
    copyLabel={isProjectScope && isHistorical ? '复制参考' : undefined}
    contextKey={documentContext}
    hideDownload={projectHandoffScene}
    unavailableReason={content.rulesLoading ? '正在读取本版本规则MD' : content.rulesError ? '规则MD读取失败：' + content.rulesError : undefined}
    headerDownload={currentScene && !projectHandoffScene ? { includeTask, onChange: checked => setTaskAttachment(checked ? documentContext : null) } : undefined}
  />
  const supplementary = <>
    <details className="a3-execution-boundary"><summary>演示范围与布局说明</summary><p className="a3-execution-note">{template.rules.find(rule=>rule.startsWith('运行演示/'+controlSelection.layout+'：'))?.replace(/^运行演示\/[^：]+：/,'运行演示：')??(isHistorical?'本版未捕获布局覆盖说明；预览使用当前实现与本版冻结主题。':'运行演示：当前合法预设，仅作用本页示例。')}</p><p>组合沿当前合法预设；恢复基础布局·正常态后可切换其他布局或状态。布局像素为本站可调基线，具体规则见下方同版资料。</p></details>
    {scenarioDocument}
    {!isProjectScope && !canReturn && <section className="a3-project-compare" aria-label="选择项目对照"><p role={!readReady ? access.projectReadState === 'error' ? 'alert' : 'status' : undefined}>{!readReady ? (access.projectReadState === 'error' ? '暂时无法读取项目与权限，请重新读取后选择。' : '正在核对可访问项目与权限…') : sourceProjectId ? '原项目当前不可访问，请明确选择可见项目。' : '选择项目后，可对照该项目已保存的主题。'}</p><AppSelect aria-label="对照项目" value={candidate?.id ?? ''} disabled={!readReady || !visibleProjects.length} onChange={event => setCandidateId(event.target.value)}><option value="">请选择项目</option>{visibleProjects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</AppSelect>{access.projectReadState === 'error' && <DSButton onClick={() => void access.refresh()}>重新读取项目与权限</DSButton>}<DSButton disabled={!candidate} onClick={() => {
      if (!candidate || !canDiscard(true)) return
      const next = new URLSearchParams(params); next.set('version', 'draft'); next.delete('project')
      navigate({ pathname: '/projects/' + candidate.id + '/templates/' + template.id, search: '?' + next, hash: location.hash }, { state: location.state })
    }}>查看所选项目</DSButton>{!visibleProjects.length && <Link to="/projects">查看项目与权限</Link>}</section>}
    <ResourceTaskReferences kind="template" id={template.id} />
    <details className="developer-details a3-documentation"><summary>使用说明与代码</summary><section><h2>适用场景</h2><p>{template.semantic}</p><ul className="rule-list">{template.rules.map(rule => <li key={rule}><Check size={15} aria-hidden="true" />{rule}</li>)}</ul></section><section><h2>数据与动作责任</h2><p>{demoResponsibility}</p>{isHistorical && <p>当前页面实现应用此版本的冻结样式与组合能力。实际项目交付仍需核对该版本匹配的组件包。</p>}<p>当前请求：<code>{location.pathname + location.search + location.hash}</code></p></section><section><h2>AI 模板契约</h2><p><strong>{template.status === 'stable' ? '稳定' : template.status === 'review' ? '审核中' : '草稿'}</strong> · {template.schemaVersion} · v{template.templateVersion}</p><dl className="definition-list"><div><dt>任务意图</dt><dd>{template.intent}</dd></div><div><dt>必需组件</dt><dd>{template.requiredComponents.join('、') || '待确认'}</dd></div><div><dt>必要状态</dt><dd>{template.necessaryStates.join('、')}</dd></div><div><dt>参考实现</dt><dd><code>{template.example}</code></dd></div></dl><h3>页面槽位</h3><ul className="rule-list">{template.slots.map(slot => <li key={slot.id}><Check size={15} aria-hidden="true" /><span><strong>{slot.label}</strong>{slot.required ? '（必需）' : '（可选）'}：{slot.accepts.join('、')}</span></li>)}</ul></section><section><h2>已有代码</h2>{!frozenBlocked && !unavailable && variant ? <ComponentCodeBlock label="模板引用代码" contextKey={location.pathname + location.search + '/' + currentSource} code={exampleUsage('TemplateExample', { templateId: template.id, variant }, previewStyle, { project: isProjectScope ? project.id : 'global', version: isProjectScope ? requestedVersion : 'baseline' })} /> : <p>当前请求尚不能生成可用示例代码，请先解决读取或方案问题。</p>}</section></details>
  </>

  const sceneSettings = <ExperienceSettings><div id="a3-demo-settings" className="a3-demo-settings"><fieldset className="a3-demo-group"><legend>页面预设</legend>
        {choice.layouts.length > 1 && <div className="a3-setting"><span>功能预设</span><AppSelect aria-label="功能预设" value={selection?.layout??''} disabled={!selection||frozenBlocked||Boolean(capabilityReason)||treeSubmitting} onChange={event=>changeSelection({...controlSelection,layout:event.target.value as TemplateLayout})}>
          {!selection&&<option value="">请求方案不可用</option>}
          {choice.layouts.filter(layout=>!layoutUnavailableReason(layout.value,controlSelection)&&!(layout.value==='grouped-header'&&isHistorical&&!frozen.supportsTableComposition)||layout.value===selection?.layout).map(layout=><option key={layout.value} value={layout.value}>{layout.label}</option>)}
        </AppSelect></div>}
        <div className="a3-setting"><span>起始状态（重新载入）</span>{selection&&selection.layout==='basic'&&!selection.longContent?<AppSelect aria-label="起始预设" value={selection.state} disabled={frozenBlocked||treeSubmitting} onChange={event=>changeSelection({...controlSelection,state:event.target.value as TemplateState})}>{choice.states.filter(state=>!stateUnavailableReason(state,controlSelection)).map(state=><option key={state} value={state}>{templateStateLabel(state, template.id)}</option>)}</AppSelect>:<p>{selection ? selection.longContent ? '长内容样例' : '正常 · 此布局仅提供正常起点' : '请求方案不可用'}</p>}</div>
        {supportsLongTemplateContent(template.id)&&selection&&selection.layout==='basic'&&selection.state==='ready'&&<div className="a3-setting"><DSCheckbox label="长内容样例" checked={selection.longContent} disabled={frozenBlocked} onChange={longContent=>changeSelection({...selection,longContent})}/></div>}

{!unavailable&&(controlSelection.layout!=='basic'||controlSelection.state!=='ready'||controlSelection.longContent)&&<DSButton variant="secondary" disabled={frozenBlocked||treeSubmitting} onClick={()=>changeSelection(basic,true)}>恢复默认演示</DSButton>}</fieldset><fieldset className="a3-demo-group a3-demo-group--business"><legend>{assetId==='template-ai-chat'&&structure==='inline'?'资源业务模拟':'业务模拟'}</legend>
        {dashboard && <div ref={setDashboardSettingsTarget} className="a3-setting" />}
        {['template-kanban','template-calendar'].includes(template.id)&&<div ref={setWorkflowSettingsTarget} className="a3-setting"/>}
        
        <div ref={setSceneSettingsTarget}/>
</fieldset>
      </div>
      </ExperienceSettings>
  const hideIdleFeedback=hidePublicIdleDemoFeedback({project:isProjectScope,blocked:frozenBlocked,unavailable:!!unavailable,state:selection?.state??'',phase:live?.key===previewKey?live.snapshot.phase:undefined})
  const sceneToolbar = !compactList && template.id!=='template-detail' ? hideIdleFeedback?<h2 id="a3-preview-title" className="visually-hidden" tabIndex={-1}>交互示例</h2>:<header className="a3-scene-toolbar"><h2 id="a3-preview-title" className="visually-hidden" tabIndex={-1}>交互示例</h2><p className="a3-live-state">当前演示：{frozenBlocked?(frozen.error?'冻结主题读取失败':treeCapability.loading?'正在核对本版树组件能力':'正在读取冻结主题'):unavailable?'请求方案不可用':selection?.layout==='grouped-header'?'多级表头结构演示 · 可选择示例行':live?.key===previewKey?live.snapshot.location+' · '+live.snapshot.phase:focusedPreview&&(handoff.data||['wide-reading','narrow-input','conversation-document','filter-results-reader','document-reader','centered','conversation'].includes(selection?.layout??''))?'布局已就绪':'正在准备演示…'}</p></header> : undefined

  return <div className={`page a3-page template-detail-page${compactList ? ' a3-list-page' : ''}${focusedPreview?' a3-focused-preview':''}`} data-template-scene={template.id} ref={pageRef}>
    <TaskDirectoryBack fallback={currentScene ? href(isProjectScope ? `/projects/${project.id}/patterns` : '/patterns', directoryParams) : href(base)} />
    {currentScene && <nav className="a3-scenario-nav" aria-label="切换页面场景">
      {pageScenarios.filter(task => content.templates.some(item => item.id === task.template)).map(task => {
        const current = task.template === template.id
        const next = new URLSearchParams(current ? params : directoryParams)
        if (!current) {next.delete('node');next.delete('structure');next.delete('pageId')}
        return <Link key={task.id} to={href(base + '/' + task.template, next)} state={location.state} aria-current={current ? 'page' : undefined}
          onClick={event => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && (current || !canDiscard())) event.preventDefault()
          }}>{task.name}</Link>
      })}
    </nav>}
    <header className="a3-page-header">
      <div><h1 ref={titleRef} tabIndex={-1} data-a3-title>{sceneTitle}</h1>{currentScene && <p>{currentSource} · 本地演示数据</p>}</div>
      <div className={currentScene ? 'a3-document-actions a3-list-export' : 'a3-document-actions'}>
        {currentScene && !isProjectScope && !unavailable && <DSButton size="sm" variant="secondary" aria-controls="scene-composition" onClick={()=>{
          const details=pageRef.current?.querySelector<HTMLDetailsElement>('#scene-composition')
          if (!details) return
          details.open=true
          const summary=details.querySelector('summary')
          summary?.focus({preventScroll:true})
          summary?.scrollIntoView({block:'start'})
        }}>组合用法</DSButton>}
        {isProjectScope&&<ProjectPageBindingChoice layout={scenePreviewData?.projectLayout} scene={assetId??''} previewSelection={pageConfigurationOpen?pagePreviewSelection:undefined}/>}
        {handoffSelection && <ProjectSceneHandoff key={access.user.id} title={sceneTitle} selection={handoffSelection} state={handoff}/>}
        {currentScene && !projectHandoffScene && exportText && <ScenarioMaterialDialog key={documentContext + includeTask}
          markdown={exportText} fileKey={documentFile + (includeTask ? '-task' : '')} title={sceneTitle} scope={documentVersion}/>}
        {canReturnToStart && <Link to={startSource}>返回原任务与范围</Link>}
        {!currentScene && <Link to={'/quick-start?' + quickParams}>返回快速开始</Link>}
        {isProjectScope ? <Link to={href('/templates/' + template.id, publicParams)} state={{ ...location.state, templateSource: sourceLocation }}>对照公共基线</Link>
          : canReturn && sourceProjectId ? <Link to={href('/projects/' + sourceProjectId + '/templates/' + template.id, returnParams)} state={location.state}>返回原项目与版本</Link> : null}
      </div>
    </header>

    {!isHistorical&&!requestedPageId&&choice.structures.length>1&&['ResourceWorkflow','AIChatWorkflow','DashboardWorkflow'].includes(resolveSceneLayout(template.id,variant??'basic')?.exportName??'')&&<div className="a3-layout-choice" role="group" aria-label="场景布局"><span>布局</span>{choice.structures.map(item=><DSButton key={item.value} size="sm" variant={structure===item.value?'primary':'secondary'} aria-pressed={structure===item.value} onClick={()=>{if(structure===item.value||!canDiscard(true))return;const next=new URLSearchParams(params);next.set('structure',item.value);navigate({pathname:location.pathname,search:'?'+next,hash:location.hash},{replace:true,state:location.state})}}>{item.label}</DSButton>)}</div>}
    {handoff.data&&!isHistorical&&<PreviewScope vars={previewStyle}><ProjectPageLayoutConfiguration blocked={frameEditing} onSessionChange={setPageSessionActive} data={handoff.data} onPreviewChange={receivePagePreview} onSaved={saved=>{if(saved){const next=new URLSearchParams(params);next.set('pageId',saved.pageId);next.set('variant',saved.variant);next.delete('structure');navigate({pathname:'/projects/'+project.id+'/templates/'+saved.sceneId,search:'?'+next,hash:location.hash},{replace:true,state:location.state})}handoff.retry()}} onOpenChange={setPageConfigurationOpen}/></PreviewScope>}
    <TaskContentNavigation id={template.id} />

    <div className="a3-workbench" data-editing-page={pageConfigurationOpen||undefined}>
      
      <section className="a3-preview-column a3-preview-column--scene" data-public-form={!isProjectScope && template.id==='template-form' || undefined} aria-labelledby={template.id==='template-detail'?undefined:'a3-preview-title'} aria-label={template.id==='template-detail'?'资源详情交互示例':undefined}
        style={{ '--a3-scene-surface': previewStyle['--surface-primary'], '--a3-scene-inset': previewStyle['--spacing-16'] } as CSSProperties}>{compactList ? <header className="a3-list-preview-heading">
        <div><h2 id="a3-preview-title" className="ds-visually-hidden">交互示例</h2><p>{live?.key === previewKey && !unavailable ? live.snapshot.location + ' · ' + live.snapshot.phase : selection ? '起始状态：' + templateStateLabel(selection.state, template.id) : '请求方案不可用'}</p></div>
      </header> : (frozenBlocked || unavailable || (handoffSelection && !handoff.data)) ? sceneToolbar : null}
        {!compactList && params.has('scenario') && <p className="a3-source-note">原查询 scenario={params.get('scenario')} 已保留；模板初态由当前方案决定。</p>}
        {frozenBlocked ? <div className="a3-read-state" aria-busy={frozen.loading || treeCapability.loading || undefined}><h3>{frozen.error ? '冻结主题读取失败' : treeCapability.loading?'正在核对本版树组件能力':'正在读取冻结主题'}</h3><p role={frozen.error ? 'alert' : 'status'}>{frozen.error || '正在核对 v' + requestedVersion + ' 的原始样式与组合能力…'}</p>{frozen.error && <DSButton onClick={frozen.retry}>重新读取此版本</DSButton>}</div> : unavailable ? <div className="a3-read-state"><h3>请求方案当前不能预览</h3><p role="alert">{capabilityReason || '此模板不支持请求值：' + (requestedVariant === '' ? '（空值）' : requestedVariant)}</p>{canRecoverToBasic && <><p>请明确选择基础布局·正常态后继续。</p><DSButton variant="secondary" onClick={()=>changeSelection(basic,true)}>明确改看基础布局·正常态</DSButton></>}{template.id==='template-tree'&&treeCapability.error&&<DSButton onClick={treeCapability.retry}>重新读取树组件能力</DSButton>}{capabilityReason && <><Link to={href('/projects/' + project.id + '/components/'+(template.id==='template-tree'?'tree':dashboard?'line-chart':'table'))}>查看此版本所需组件资料</Link>{frozen.tableCompositionError && <DSButton onClick={frozen.retry}>重新读取此版本</DSButton>}</>}</div>
          : handoffSelection && !scenePreviewData ? <div className="a3-read-state" aria-busy={handoff.loading || undefined}>
            <p role={handoff.error ? 'alert' : 'status'}>{handoff.error || '正在核对此范围的场景和批准组件…'}</p>
            {handoff.error && <DSButton variant="secondary" onClick={handoff.retry}>重新读取</DSButton>}
          </div>
          : missingStructure.length ? <p role="status">当前项目尚未批准此布局需要的组件：{missingStructure.join('、')}。请由项目管理员确认。</p> : <PreviewScope vars={previewStyle}><ProjectSceneFrame blocked={pageSessionActive} onEditingChange={setFrameEditing} projectShell={scenePreviewData?.projectShell} toolbar={sceneToolbar} projectId={project.id} projectName={project.shortName} sceneId={template.id} pageId={requestedPageId} title={sceneTitle} version={requestedVersion} layout={scenePreviewData?.projectLayout} onSaved={handoff.retry} canNavigate={canDiscard} availableScenes={content.templates.map(item=>item.id)}><div className="template-preview-shell a3-preview scene-workspace" data-scene={template.id} style={previewStyle}>{scenePreviewData?.resolvedPageLayout?<ResolvedProjectPage data={scenePreviewData} settingsTarget={sceneSettingsTarget}/>:<TemplateExample dashboardChartExports={isProjectScope?approvedStructureExports:undefined} dashboardBreakdowns={!isHistorical||template.templateVersion!=='1.0.0'} resourceSettingsTarget={sceneSettingsTarget} key={previewKey} layoutOverrides={{structure}} templateId={template.id} variant={variant!} onSnapshot={receiveSnapshot} dashboardSettingsTarget={dashboard ? dashboardSettingsTarget : undefined} workflowSettingsTarget={['template-kanban','template-calendar'].includes(template.id)?workflowSettingsTarget:undefined} nodeId={template.id==='template-tree'?(params.get('node')??'root'):undefined} onNodeChange={template.id==='template-tree'?id=>{const next=new URLSearchParams(params);if(id==='root')next.delete('node');else next.set('node',id);navigate({pathname:location.pathname,search:next.size?'?'+next:'',hash:location.hash},{replace:true,state:location.state})}:undefined} />}</div></ProjectSceneFrame></PreviewScope>}
        {sceneSettings}
      </section>
    </div>
    {currentScene && !isHistorical && !unavailable && <PreviewScope vars={previewStyle}><SceneCompositionExamples key={template.id}
      sceneId={template.id} projectId={projectId} approved={isProjectScope ? project.componentIds : undefined}
      requestOpen={params.get('example') === 'composition'} /></PreviewScope>}
    {currentScene ? <details className="developer-details a3-list-notes"><summary>场景说明与细则</summary>{supplementary}</details> : supplementary}
  </div>
}




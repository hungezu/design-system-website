import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { ComponentCodeBlock } from './ComponentCodeBlock'
import { COMPONENT_CATALOG, componentDisplayName } from '../design-system/component-catalog'
import { publicAssetUrl } from '../services/environment'
import { dashboardRecords } from '../examples/dashboard-data'
import './SceneCompositionExamples.css'

interface SceneSample {
  file: string
  title: string
  references: [string,string][]
}
const samples: Record<string,SceneSample> = {
  'template-list': {file:'ResourceDistribution', title:'分配资料与确认清单',references:[
    ['PatternFly · 批量选择','https://www.patternfly.org/patterns/bulk-selection/'],['Elastic UI · 数据网格','https://eui.elastic.co/docs/components/data-grid/']]},
  'template-detail': {file:'ResourceReview',title:'成员与复核记录',references:[
    ['GOV.UK · 核对资料','https://design-system.service.gov.uk/patterns/check-answers/'],['Atlassian · 评论','https://atlassian.design/components/comment/']]},
  'template-form': {file:'ThresholdForm',title:'适用范围与继承设置',references:[
    ['GOV.UK · 修复校验错误','https://design-system.service.gov.uk/patterns/validation/'],['Fluent 2 · 字段','https://fluent2.microsoft.design/components/web/react/core/field/usage/']]},
  'template-tree': {file:'CategoryHandbook',title:'分类手册与分步导览',references:[
    ['Fluent 2 · 树导航','https://fluent2.microsoft.design/components/web/react/core/tree/usage/'],['React Aria · Tree','https://react-aria.adobe.com/Tree']]},
  'template-dashboard': {file:'ReportReceipt',title:'报告摘要与指标对照',references:[
    ['Carbon · 图例','https://www.carbondesignsystem.com/building-blocks/data-visualization/legends'],['shadcn/ui · 图表','https://ui.shadcn.com/docs/components/radix/chart']]},
  'template-ai-chat': {file:'AnswerFeedback',title:'回答引用与反馈',references:[
    ['PatternFly · 消息操作','https://staging.patternfly.org/extensions/chatbot/messages/'],['Primer · 设计变量','https://primer.style/product/primitives/']]},
  'template-kanban': {file:'TaskReviewDeck',title:'逐项复核任务',references:[
    ['Atlassian · 替代拖动的操作','https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines/'],['GOV.UK · 多项任务','https://design-system.service.gov.uk/patterns/complete-multiple-tasks/']]},
  'template-calendar': {file:'EventBrief',title:'排期邀请与参加人员',references:[
    ['FullCalendar · 键盘与读屏','https://fullcalendar.io/docs/accessibility'],['React Spectrum · 日期选择','https://react-spectrum.adobe.com/DatePicker']]},
}
const sourceFiles = import.meta.glob('../examples/compositions/*.tsx', {eager:true,query:'?raw',import:'default'}) as Record<string,string>
const modules = import.meta.glob<{default:ComponentType<{logoSrc?:string;events?:readonly (typeof dashboardRecords)[number][]}>}>('../examples/compositions/*.tsx')
const components = Object.fromEntries(Object.entries(modules).map(([path,load])=>[path,lazy(load)]))
const importPattern = /import\s*\{([^}]+)\}\s*from ['"]\.\.\/\.\.\/runtime['"]/
function sourceFor(sample: SceneSample) {
  const path = '../examples/compositions/'+sample.file+'.tsx'
  const source = sourceFiles[path]
  const names = new Set(source.match(importPattern)?.[1].split(',').map(x=>x.trim()))
  return {source, Example:components[path], ids:COMPONENT_CATALOG.filter(c=>names.has(c.runtimeExport)).map(c=>c.componentId)}
}
export function ComponentScenarioLinks({componentId,projectId,approved}:{componentId:string;projectId?:string;approved?:readonly string[]}) {
  const links = Object.entries(samples).filter(([,sample])=>{
    const {ids}=sourceFor(sample)
    return ids.includes(componentId) && (!projectId || ids.every(id=>approved?.includes(id)))
  })
  if (!links.length) return null
  return <nav className="component-scene-links" aria-label="相关场景示例"><strong>在场景中使用</strong>{links.map(([id,sample])=>
    <Link key={id} to={(projectId?'/projects/'+encodeURIComponent(projectId):'')+'/templates/'+id+'?'+(projectId?'version=draft&':'')+'example=composition'}>{sample.title}</Link>)}</nav>
}
export function SceneCompositionExamples({sceneId,projectId,approved,requestOpen}:{
  sceneId:string;projectId?:string;approved?:readonly string[]; requestOpen:boolean
}) {
  const sample = samples[sceneId]
  const [open,setOpen] = useState(requestOpen)
  const summary=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!requestOpen)return
    setOpen(true)
    summary.current?.focus({preventScroll:true})
    summary.current?.scrollIntoView({block:'start'})
  },[requestOpen])
  if(!sample)return null
  const {source,Example,ids}=sourceFor(sample)
  if (projectId && (!approved || !ids.every(id=>approved.includes(id)))) return <p className="scene-compose-public-link"><Link to={'/templates/'+sceneId+'?example=composition'}>在公共库查看组合用法</Link></p>
  const pkg='@design-workspace/'+(projectId ?? 'catalog-acceptance')
  const code=source.replace("from '../../runtime'", "from '"+pkg+"'")
  return <details id="scene-composition" className="scene-compose" open={open} onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary ref={summary}>组件组合 · {sample.title}</summary>
    {open && <div className="scene-compose__body">
      <div className="scene-compose__example" data-composition={sceneId}><Suspense fallback={<p role="status">正在加载示例…</p>}><Example logoSrc={publicAssetUrl('assets/hj-logo-112.png')} events={dashboardRecords} /></Suspense></div>
      <div className="scene-compose__docs"><nav aria-label="此示例使用的组件">{ids.map(id=><Link key={id} to={projectId?'/projects/'+projectId+'/components/'+id+'?version=draft':'/components/'+id}>{componentDisplayName(id)}</Link>)}</nav>
        <ComponentCodeBlock label="组合示例源码" contextKey={sceneId+'/'+pkg} code={code} disclosure={{summary:'查看调用代码',copyLabel:'复制组合代码'}} />
        <details><summary>设计参考</summary><ul>{sample.references.map(([name,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>)}</ul></details>
      </div></div>}
  </details>
}


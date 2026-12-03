import {lazy,Suspense} from 'react'
import {ProjectPageLayout} from './ProjectPageLayouts'
import {SceneLayoutGeometry} from './SceneLayoutGeometry'
import type {PageLayoutOverrides} from '../services/project-page-layout'
const KanbanWorkflow=lazy(()=>import('./KanbanWorkflow').then(m=>({default:m.KanbanWorkflow})))
const CalendarScheduleWorkflow=lazy(()=>import('./CalendarScheduleWorkflow').then(m=>({default:m.CalendarScheduleWorkflow})))
import { resolveSceneLayout } from './scene-layout-registry'
import {GroupedTableExample} from '../components/GroupedTableExample'
import {useState} from 'react'
import { DSEmpty, DSSelect,DSSteps,DSBarChart } from '../runtime'
import { ResourceWorkflow } from './ResourceWorkflow'
import {patternPresets} from './pattern-presets'
import {TreeResourceWorkflow} from './TreeResourceWorkflow'
import { AIChatWorkflow } from './AIChatWorkflow'
import { DashboardWorkflow } from './DashboardWorkflow'
type TemplateExampleProps={dashboardChartExports?:readonly string[];dashboardBreakdowns?:boolean;resourceSettingsTarget?:HTMLElement|null;templateId:string;variant?:string;layoutOverrides?:PageLayoutOverrides;onSnapshot?:import('./ResourceWorkflow').ResourceWorkflowProps['onSnapshot'];nodeId?:string;onNodeChange?:(id:string)=>void;dashboardSettingsTarget?:HTMLElement|null;workflowSettingsTarget?:HTMLElement|null}
export function TemplateExample(props:TemplateExampleProps){return <SceneLayoutGeometry overrides={props.layoutOverrides} paddingTarget={props.templateId==='template-list'?'business':undefined}><TemplateContent {...props}/></SceneLayoutGeometry>}
function TemplateContent({dashboardChartExports,dashboardBreakdowns,resourceSettingsTarget,templateId,variant='basic',layoutOverrides,onSnapshot,nodeId,onNodeChange,dashboardSettingsTarget,workflowSettingsTarget}:TemplateExampleProps) {
 const selected = resolveSceneLayout(templateId, variant)
 if (!selected) return <DSEmpty title="模板情形不可用" description="请选择当前场景支持的布局或演示预设。" />
 const props = selected.props
 if(selected.exportName==='KanbanWorkflow')return <Suspense fallback={<p role="status">正在读取看板…</p>}><KanbanWorkflow variant={String(props.variant)} onSnapshot={onSnapshot} settingsTarget={workflowSettingsTarget}/></Suspense>
 if(selected.exportName==='CalendarScheduleWorkflow')return <Suspense fallback={<p role="status">正在读取排期…</p>}><CalendarScheduleWorkflow variant={String(props.variant)} onSnapshot={onSnapshot} settingsTarget={workflowSettingsTarget}/></Suspense>
 if(selected.exportName==='ProjectPageLayout')return <ProjectPageLayout {...layoutOverrides} layoutId={String(props.layoutId)} viewKey={variant}/>
 if(selected.exportName === 'DashboardWorkflow') return <DashboardWorkflow showBreakdowns={dashboardBreakdowns} chartAdapters={{Bar:dashboardChartExports===undefined||dashboardChartExports.includes('DSBarChart')?DSBarChart:undefined}} structure={layoutOverrides?.structure} key={variant} variant={String(props.variant)} onSnapshot={onSnapshot} settingsTarget={dashboardSettingsTarget}/>
 if(selected.exportName === 'AIChatWorkflow') return <AIChatWorkflow businessContent={<ResourceWorkflow demoLabelPrefix="资源" demo settingsTarget={resourceSettingsTarget}/>} demo settingsTarget={resourceSettingsTarget} key={variant} structure={layoutOverrides?.structure} variant={String(props.variant)} onSnapshot={onSnapshot}/>
 if(selected.exportName === 'TreeResourceWorkflow') return <TreeResourceWorkflow settingsTarget={resourceSettingsTarget} scenario={String(props.scenario)} nodeId={nodeId} onNodeChange={onNodeChange} onSnapshot={onSnapshot}/>
 if(selected.exportName === 'GroupedTableExample') return <GroupedTableExample fixed={Boolean(props.fixed)} selectable={Boolean(props.selectable)}/>
 return <ResourceWorkflow renderSteps={current=><DSSteps items={['基本信息','补充信息']} current={current}/>} demo settingsTarget={resourceSettingsTarget} key={templateId+'/'+variant} {...props as import('./ResourceWorkflow').ResourceWorkflowProps} structure={layoutOverrides?.structure} onSnapshot={onSnapshot}/>
}
export function PatternExample({patternId,initialScenario,onScenarioChange}:{patternId:string;initialScenario?:string;onScenarioChange?:(value:string)=>void}) {
 const options=patternPresets[patternId]
 const [selected,setSelected]=useState(initialScenario??options?.[0]?.id??'')
 if(!options)return <DSEmpty title="模式不可用" description="请使用交付包中的模式 ID。"/>
 const active=options.find(option=>option.id===selected)
 if(!active)return <DSEmpty title="模式情形不可用" description="请使用当前模式提供的情形 ID。"/>
 return <section className="pattern-business-example"><DSSelect className="example-scenario-select" label="业务情形" value={selected} options={options.map(option=>({value:option.id,label:option.label}))} onChange={value=>{if(document.querySelector('.resource-workflow[data-unsaved="true"]')&&!window.confirm('当前编辑尚未保存，确定切换情形吗？'))return;setSelected(value);onScenarioChange?.(value)}}/><ResourceWorkflow demo key={`${patternId}/${selected}`} {...active.props}/></section>
}

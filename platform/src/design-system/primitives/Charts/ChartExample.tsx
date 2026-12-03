import {useState} from 'react'
import {CHART_COMPONENTS,CHART_COMPONENT_IDS} from '../../../data/chart-components'
import {buildChartDemoCase,buildChartDemoThemeVariables,type ChartDemoCase} from '../../../data/chart-demo-cases'
import {CHART_UPSTREAM_NOTICES} from '../../../data/chart-notices'
import {PreviewScope} from '../../theme/PreviewScope'
import {usePreviewVariables} from '../../theme/preview-context'
import {DSButton} from '../Button'
import {DSAreaChart,DSBarChart,DSLineChart,DSPieChart,DSRadarChart} from './index'

function Plot({example}:{example:ChartDemoCase}){
 const props={data:example.useDefaultData?undefined:example.data,state:example.state,title:example.title,unit:example.unit}
 switch(example.id){
  case 'line-chart':return <DSLineChart {...props} interpolation={example.interpolation} seriesLineStyles={example.seriesLineStyles} seriesLabels={example.seriesLabels}/>
  case 'bar-chart':return <DSBarChart {...props} seriesLabels={example.seriesLabels} variant={example.appearance==='horizontal'||example.appearance==='stacked'?example.appearance:'default'}/>
  case 'area-chart':return <DSAreaChart {...props} variant={example.appearance==='stacked'?'stacked':'default'}/>
  case 'pie-chart':return <DSPieChart {...props} variant={example.appearance==='donut'?'donut':'default'}/>
  case 'radar-chart':return <DSRadarChart {...props}/>
  default:return null
 }
}
/** Only this demonstration changes mode. It never persists or replaces a project's theme. */
function TwoThemePlot({example}:{example:ChartDemoCase}){
 const [mode,setMode]=useState<'light'|'dark'>('light')
 const vars=buildChartDemoThemeVariables(mode,usePreviewVariables())
 return <><div className="chart-theme-preview__choices" role="group" aria-label="图表示例主题">{(['light','dark'] as const).map(value=><DSButton key={value} size="sm" variant="secondary" aria-pressed={mode===value} onClick={()=>setMode(value)}>{value==='light'?'浅色':'深色'}</DSButton>)}</div><PreviewScope vars={vars}><Plot example={example}/></PreviewScope></>
}
export function ChartExample({id,variant='default'}:{id:string;variant?:string}){
 const example=buildChartDemoCase(id,variant)
 if(!example)return null
 return <div className="chart-example">{example.description&&<p className="chart-example__notice">{example.description}</p>}{variant==='two-themes'?<TwoThemePlot example={example}/>:<Plot example={example}/>}<details className="owned-chart__data chart-example__notice"><summary>图表来源与许可</summary><p>Recharts 3.10.1 / shadcn/ui Charts，现成引擎与示例适配。本站组合不表示旧项目组件包新增图表准入。</p><pre style={{whiteSpace:'pre-wrap'}}>{CHART_UPSTREAM_NOTICES}</pre></details></div>
}
export function ChartThemePreview({ids=CHART_COMPONENT_IDS}:{ids?:readonly string[]}){
 const allowed=CHART_COMPONENTS.filter(c=>ids.includes(c.id))
 const [id,setId]=useState<string>(allowed[0]?.id??'')
 const [activated,setActivated]=useState(false)
 const current=allowed.some(c=>c.id===id)?id:allowed[0]?.id
 if(!current)return null
 return <details className="chart-theme-preview" onToggle={event=>{if(event.currentTarget.open)setActivated(true)}}><summary>图表主题预览（Recharts演示）</summary><p>仅展示本项目已纳入的图表，主题预览不代表历史组件包新增能力。</p><div className="chart-theme-preview__choices" aria-label="图表类型">{allowed.map(c=><DSButton key={c.id} size="sm" variant="tertiary" aria-pressed={current===c.id} onClick={()=>setId(c.id)}>{c.name.split(' ')[0]}</DSButton>)}</div>{activated&&<ChartExample id={current}/>}</details>
}

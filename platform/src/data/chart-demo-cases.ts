import type {ChartDatum,DSChartProps} from '../design-system/primitives/Charts'
import {CHART_DEMO_DATA,RADAR_DEMO_DATA} from './chart-demo'
import {CHART_COMPONENT_IDS} from './chart-components'
import type {CSSProperties} from 'react'
import {PROJECT_THEME_MODE_VALUES} from '../services/project-theme'
import {chartThemeVariables} from '../design-system/primitives/Charts/chart-theme'

/** Demo-only role mapping. It is not a saved project theme or a package approval. */
export function buildChartDemoThemeVariables(mode:'light'|'dark',inherited:CSSProperties={}):CSSProperties {
 const roles=PROJECT_THEME_MODE_VALUES[mode]
 // A captured chart alias may already resolve to the previous mode's literal.
 // Rebuild local chart roles with the chosen surfaces instead of retaining those
 // stale aliases; keep the project's brand and all unrelated overrides intact.
 const base={...Object.fromEntries(Object.entries(inherited).filter(([key])=>!key.startsWith('--chart-'))),'--surface-canvas':roles.surfaceCanvas,'--surface-primary':roles.surfacePrimary,'--surface-secondary':roles.surfaceSecondary,'--text-primary':roles.textPrimary,'--text-secondary':roles.textSecondary,'--border-default':roles.borderDefault} as CSSProperties
 return {...base,...chartThemeVariables(base),'--chart-surface':roles.surfacePrimary,'--chart-text':roles.textPrimary,'--chart-axis':roles.textSecondary,'--chart-grid':roles.borderDefault,'--chart-hover':roles.surfaceSecondary} as CSSProperties
}

export interface ChartDemoCase {
 id:string
 /** Same source rows are used by the plot and its existing data disclosure. Null never means zero. */
 data:ChartDatum[]
 state:NonNullable<DSChartProps['state']>
 appearance:NonNullable<DSChartProps['variant']>
 title:string
 unit:string
 seriesLabels?:Partial<Record<'primary'|'secondary',string>>
 /** Monthly/weekly discrete counts connect their actual samples, never invent a between-sample peak. */
 interpolation?:'linear'
 seriesLineStyles?:Partial<Record<'primary'|'secondary','solid'|'dashed'>>
 description?:string
 /** Preserve the existing default illustration and its original series names. */
 useDefaultData:boolean
}
/** Pure shared builder for the rendered illustration and its copyable calling code. */
export function buildChartDemoCase(id:string,variant='default'):ChartDemoCase|null {
 if(!CHART_COMPONENT_IDS.includes(id))return null
 const radar=id==='radar-chart'
 let data=(radar?RADAR_DEMO_DATA:CHART_DEMO_DATA).map(row=>id==='bar-chart'?{label:row.label,primary:row.primary,secondary:row.secondary}:{...row})
 const state=variant==='loading'||variant==='empty'||variant==='error'?variant:'ready'
 const business=variant==='business-data'&&(id==='line-chart'||id==='bar-chart')
 const boundary=['zero','missing','long-label'].includes(variant)||business
 let description:string|undefined
 if(variant==='zero'){
  data=data.map(row=>({...row,primary:0,secondary:0}))
  description=id==='pie-chart'?'所有已记录值为 0，合计为 0；不绘制虚假份额。':'所有已记录值为 0；零值不是缺失记录。'
 }
 if(variant==='missing'){
  data=data.map((row,index)=>({...row,primary:index===1?null:row.primary,secondary:index===3?null:row.secondary}))
  description=radar?'同尺度维度存在未记录值，保留原数据并显示校验反馈。':id==='pie-chart'?'未记录分类不计入份额分母；数据表保留“未记录”。':'未记录值保持 null，不补成 0 或伪造连线；可展开同源数据核对。'
 }
 if(variant==='long-label'){
  data=data.map((row,index)=>({...row,label:radar?`${row.label}：跨团队资源协同质量评估`:`第${index+1}阶段：跨部门资料归集与规范核验`}))
  description='长类别名保留在原数据、悬停提示和数据表；图轴按现有组件空间显示。'
 }
 if(state==='empty')data=[]
 if(business)data=[{label:'第1周',primary:18,secondary:4},{label:'第2周',primary:24,secondary:2},{label:'第3周',primary:21,secondary:0}]
 return {id,data,state,appearance:variant==='horizontal'||variant==='stacked'||variant==='donut'?variant:'default',title:business?'周度资料核验结果（合成示例）':radar?'演示评分（统一0–100尺度）':'演示月份资源登记量',unit:business?'条':radar?'分':'项',seriesLabels:business?{primary:'通过',secondary:'待补充'}:undefined,interpolation:id==='line-chart'?'linear':undefined,seriesLineStyles:id==='line-chart'?{secondary:'dashed'}:undefined,description,useDefaultData:!boundary&&state!=='empty'}
}

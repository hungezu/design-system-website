import type {DSScatterChartProps} from './primitives/AnalyticalCharts/ScatterChart'
import type {DSHeatmapChartProps} from './primitives/AnalyticalCharts/HeatmapChart'
import type {DSFunnelChartProps} from './primitives/AnalyticalCharts/FunnelChart'
import type {DSWaterfallChartProps} from './primitives/AnalyticalCharts/WaterfallChart'
import type {DSBoxPlotChartProps,DSTreemapChartProps,DSBulletChartProps,DSSparklineChartProps} from './primitives/MetricCharts'
export type AnalyticalDemoCase=
 |{component:'DSScatterChart';props:DSScatterChartProps}|{component:'DSHeatmapChart';props:DSHeatmapChartProps}
 |{component:'DSFunnelChart';props:DSFunnelChartProps}|{component:'DSWaterfallChart';props:DSWaterfallChartProps}
 |{component:'DSBoxPlotChart';props:DSBoxPlotChartProps}|{component:'DSTreemapChart';props:DSTreemapChartProps}
 |{component:'DSBulletChart';props:DSBulletChartProps}|{component:'DSSparklineChart';props:DSSparklineChartProps}
/** Pure data shared by live examples and literal public-package snippets. */
export function analyticalChartDemoCase(id:string,variant='default'):AnalyticalDemoCase|undefined{
 const is=(kind:string)=>variant===kind,state=is('loading')?'loading':is('error')?'error':'ready',zero=is('zero')
 const label=(name:string)=>is('long-label')?name+'：跨部门年度资源协作核验与处理记录':name
 const analyticalState=is('empty')?'empty':state
 if(id==='scatter-chart')return {component:'DSScatterChart',props:{title:'资源处理分布',state:analyticalState,xLabel:'耗时（分钟）',yLabel:'处理量（条）',sizeLabel:'参与人数',data:is('invalid')?[{id:'bad',label:'异常记录',x:NaN,y:1}]:[{id:'a',label:label('内容运营'),x:zero?0:12,y:zero?0:35,size:is('bubble')?6:undefined},{id:'b',label:label('研发团队'),x:zero?0:24,y:zero?0:60,size:is('bubble')?14:undefined},{id:'c',label:label('服务团队'),x:zero?0:6,y:zero?0:18,size:is('bubble')?0:undefined}]}}
 if(id==='heatmap-chart')return {component:'DSHeatmapChart',props:{title:'资源处理强度',state:analyticalState,unit:'条',xLabels:['周一','周二','周三'],yLabels:[label('资料'),label('应用')],data:[{x:'周一',y:label('资料'),value:is('invalid')?Infinity:zero?0:12},{x:'周二',y:label('资料'),value:0},{x:'周三',y:label('资料'),value:null},{x:'周一',y:label('应用'),value:zero?0:8},{x:'周二',y:label('应用'),value:zero?0:24},{x:'周三',y:label('应用'),value:zero?0:5}]}}
 if(id==='funnel-chart')return {component:'DSFunnelChart',props:{title:'资料处理阶段',state:analyticalState,unit:'条',data:[{label:label('接收'),value:is('invalid')?-1:zero?0:120},{label:label('核验'),value:zero?0:92},{label:label('归档'),value:zero?0:67},{label:label('待补充'),value:0}]}}
 if(id==='waterfall-chart')return {component:'DSWaterfallChart',props:{title:'资源数量贡献',state:analyticalState,unit:'条',data:[{label:label('期初'),kind:'total',value:zero?0:80},{label:label('新增'),value:is('invalid')?NaN:zero?0:36},{label:label('移出'),value:zero?0:-24},{label:label('无变化'),value:0},{label:label('期末'),kind:'total'}]}}
 const metricLabel=is('long-label')?'跨部门资源协作与发布审批流程中的归档审核任务':'资料归档'
 if(id==='box-plot-chart'){
  const first={label:metricLabel,min:18,q1:26,median:34,q3:47,max:68}
  if(is('negative'))Object.assign(first,{min:-20,q1:-10,median:0,q3:6,max:12})
  if(zero)Object.assign(first,{min:0,q1:0,median:0,q3:0,max:0})
  if(is('invalid'))first.q1=first.max+1
  return {component:'DSBoxPlotChart',props:{title:'任务响应耗时分布',unit:'毫秒',state,data:is('empty')?[]:[first,{label:'规范查询',min:12,q1:20,median:28,q3:38,max:56},{label:'数据同步',min:22,q1:32,median:46,q3:60,max:82}]}}
 }
 if(id==='treemap-chart'){
  const grouped=is('grouped'),data=[{group:grouped?'发布资料':undefined,label:metricLabel,value:46},{group:grouped?'发布资料':undefined,label:'组件文档',value:28},{group:grouped?'运行资料':undefined,label:'访问日志',value:18},{group:grouped?'运行资料':undefined,label:'任务索引',value:8}]
  if(is('invalid'))data[0].value=-1
  return {component:'DSTreemapChart',props:{title:'资源存储构成',unit:'GB',state,data:is('empty')?[]:data.map(row=>zero?{...row,value:0}:row)}}
 }
 if(id==='bullet-chart'){
  const data=[{label:metricLabel,value:76,target:85},{label:'规范入库',value:54,target:72}]
  if(zero)Object.assign(data[0],{value:0,target:0})
  if(is('exceeded'))data[0].value=94
  if(is('negative'))Object.assign(data[0],{value:-14,target:10})
  return {component:'DSBulletChart',props:{title:'计划完成情况',unit:'项',state,min:is('negative')?-30:0,max:100,thresholds:is('invalid')?[80,50]:[50,80],data:is('empty')?[]:data}}
 }
 if(id==='sparkline-chart'){
  const values=is('single')?[23]:is('flat')?[14,14,14,14]:zero?[3,2,0]:is('decreasing')?[20,18,21,16,12]:is('invalid')?[12,NaN]:[12,14,9,16,14,19,23]
  return {component:'DSSparklineChart',props:{title:is('long-label')?metricLabel:'每日归档量',unit:'份',state,data:is('empty')?[]:values.map((value,index)=>({label:'11月'+(index+1)+'日',value}))}}
 }
}

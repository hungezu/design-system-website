/** Adapted from shadcn/ui ChartContainer and five official Recharts examples (MIT).
 * Recharts owns geometry, scales, interaction and accessibility navigation.
 */
import {useId,useState,type CSSProperties,type ReactElement} from 'react'
import {Area,AreaChart,Bar,BarChart,CartesianGrid,Cell,LabelList,Legend,Line,LineChart,Pie,PieChart,PolarAngleAxis,PolarGrid,PolarRadiusAxis,Radar,RadarChart,Rectangle,type RectangleProps,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
import {usePreviewVariables} from '../../theme/preview-context'
import {DSButton} from '../Button'
import {DSAlert,DSEmpty,DSLoading} from '../Feedback'
import {StaticTable} from '../Table'
import {chartThemeVariables} from './chart-theme'
import {CHART_DEMO_DATA,RADAR_DEMO_DATA} from '../../../data/chart-demo'
import './Charts.css'
/** label 为类别；primary/secondary 为主/次系列。饼图仅使用 primary 计算份额。
 * fill 可覆盖饼图分类色；省略时按数据顺序循环既有五色，超过五类会复用颜色。 */
export interface ChartDatum {label:string;primary:number|null;secondary:number|null;fill?:string;[key:string]:string|number|null|undefined}
export interface ChartSeries {key:string;label:string;lineStyle?:'solid'|'dashed'}
export interface DSChartProps {data?:ChartDatum[];title?:string;unit?:string;state?:'ready'|'loading'|'empty'|'error';height?:number;style?:CSSProperties;variant?:'default'|'horizontal'|'stacked'|'donut'}
const series=['primary','secondary'] as const
type SeriesKey=typeof series[number]
type LineChartAppearance={
 /** Preserve the shared smooth default; discrete count series may request linear interpolation. */
 interpolation?:'natural'|'linear'
 presentation?:'card'|'embedded'
 /** Explicit series map data keys to labels; omitted keeps the original primary/secondary contract. */
 series?:readonly {key:string;label:string;lineStyle?:'solid'|'dashed'}[]
 seriesLabels?:Partial<Record<SeriesKey,string>>
 seriesLineStyles?:Partial<Record<SeriesKey,'solid'|'dashed'>>
}
export type DSLineChartProps=Omit<DSChartProps,'variant'|'data'>&LineChartAppearance&{variant?:'default';data?:{label:string;primary:number|null;secondary:number|null;fill?:string;[key:string]:string|number|null|undefined}[]}
export type DSBarChartProps=Omit<DSChartProps,'variant'>&{variant?:'default'|'horizontal'|'stacked';presentation?:'card'|'embedded';seriesLabels?:Partial<Record<SeriesKey,string>>;showValues?:boolean}
export type DSAreaChartProps=Omit<DSChartProps,'variant'>&{variant?:'default'|'stacked'}
export type DSPieChartProps=Omit<DSChartProps,'variant'>&{variant?:'default'|'donut';presentation?:'card'|'embedded'}
export type DSRadarChartProps=Omit<DSChartProps,'variant'>&{variant?:'default'}
type Kind='line'|'bar'|'area'|'pie'|'radar'
function Chart({kind,data:inputData,title:inputTitle,unit:inputUnit,state='ready',height=280,style,variant='default',presentation,series:inputSeries,seriesLabels,seriesLineStyles,showValues=false,interpolation='natural'}:DSChartProps&LineChartAppearance&{kind:Kind;showValues?:boolean}){
 // Demo row fills encode pie categories. Recharts also spreads row.fill into bars,
 // where it would override both series colors and contradict the series legend.
 // Explicit caller data remains intact, including deliberate per-item overrides.
 const demo=inputData===undefined,data:ChartDatum[]=inputData??(kind==='radar'?RADAR_DEMO_DATA:kind==='bar'?CHART_DEMO_DATA.map(({fill: _categoryFill,...row})=>row):CHART_DEMO_DATA)
 const title=inputTitle??(demo?(kind==='radar'?'演示评分（统一0–100尺度）':'演示月份资源登记量'):'数据图表')
 const unit=inputUnit??(demo?(kind==='radar'?'分':'项'):'')
 const defaultNames=demo?(kind==='radar'?{primary:'方案A',secondary:'方案B'}:{primary:'规范量',secondary:'组件量'}):{primary:'主系列',secondary:'次系列'}
 const names:Record<string,string>={primary:seriesLabels?.primary??defaultNames.primary,secondary:seriesLabels?.secondary??defaultNames.secondary,...Object.fromEntries(kind==='line'?(inputSeries??[]).map(item=>[item.key,item.label]):[])}
 const embedded=(kind==='line'||kind==='pie'||kind==='bar')&&presentation==='embedded'
 const activeSeries:readonly string[]=kind==='line'&&inputSeries?inputSeries.map(item=>item.key):kind==='pie'&&embedded?['primary']:series
 const seriesIndex=(key:string)=>kind==='line'&&inputSeries?inputSeries.findIndex(item=>item.key===key):series.indexOf(key as SeriesKey)
 const lineStyle=(key:string)=>inputSeries?.find(item=>item.key===key)?.lineStyle??seriesLineStyles?.[key as SeriesKey]
 const invalidSeries=kind==='line'&&inputSeries!==undefined&&(!inputSeries.length||new Set(activeSeries).size!==activeSeries.length||inputSeries.some(item=>!item.key.trim()||!item.label.trim()||['label','fill','__proto__','prototype','constructor'].includes(item.key)))
 const unitLabel=unit?`（${unit}）`:''
 const inherited=usePreviewVariables(),id=useId().replace(/[^\w-]/g,''),[hidden,setHidden]=useState<string[]>([])
 const titleId=`chart-title-${id}`
 const vars=chartThemeVariables({...inherited,...style}),total=data.reduce((sum,row)=>sum+(row.primary??0),0)
 const pieData=data.map((row,index)=>({...row,fill:row.fill??`var(--chart-${index%5+1})`})).filter(row=>row.primary!==null)
 const invalid=invalidSeries||data.some(row=>(kind==='line'?activeSeries.map(key=>row[key]):[row.primary,row.secondary]).some(value=>value!==null&&value!==undefined&&!Number.isFinite(value)))
 const invalidRadar=kind==='radar'&&data.some(row=>[row.primary,row.secondary].some(v=>v===null||v<0||v>100))
 const invalidPie=kind==='pie'&&data.some(row=>row.primary!==null&&row.primary<0)
 const canDraw=state==='ready'&&data.length>0&&!invalid&&!invalidRadar&&!invalidPie&&(kind!=='pie'||total>0&&Number.isFinite(total))
 const commonTooltip=<Tooltip isAnimationActive={false} allowEscapeViewBox={{x:false,y:false}} contentStyle={{background:'var(--chart-surface)',color:'var(--chart-text)',border:'1px solid var(--chart-grid)',borderRadius:'var(--radius-container)',fontFamily:'inherit'}} labelStyle={{color:'var(--chart-text)'}} itemStyle={{color:'var(--chart-text)'}} cursor={kind==='pie'||kind==='radar'?false:{fill:'var(--chart-hover)',fillOpacity:.45}}/>
 const legend=<Legend inactiveColor="var(--chart-axis)" wrapperStyle={{color:'var(--chart-text)',fontFamily:'inherit',fontSize:12}} formatter={value=><span style={{color:'var(--chart-text)'}}>{value}</span>}/>
 const axis={tickLine:false,axisLine:false,tick:{fill:'var(--chart-axis)',fontSize:12}}
 const horizontal=kind==='bar'&&variant==='horizontal'
 const valueGutter=showValues?Math.max(40,...data.flatMap(row=>[row.primary,row.secondary].map(value=>String(value??'').length*8+16))):16
 const axes=<><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis {...axis} type={horizontal?'number':'category'} dataKey={horizontal?undefined:'label'} padding={horizontal?undefined:{left:36,right:36}}/><YAxis {...axis} type={horizontal?'category':'number'} dataKey={horizontal?'label':undefined} width={52}/></>
 // Recharts omits zero-size bars before LabelList; the opt-in custom shape retains true zero geometry without drawing a false bar.
 let plot:ReactElement
 if(kind==='line')plot=<LineChart accessibilityLayer aria-labelledby={titleId} data={data} margin={{left:0,right:16,top:12,bottom:0}}>
  {axes}{commonTooltip}
  {activeSeries.map(key=><Line key={key} dataKey={row=>row[key]} name={names[key]} hide={hidden.includes(key)} type={interpolation} connectNulls={false} stroke={`var(--chart-${seriesIndex(key)%5+1})`} strokeDasharray={lineStyle(key)==='dashed'?'6 4':undefined} strokeWidth={2} unit={embedded?unit:undefined} dot={false} activeDot={{r:5,stroke:'var(--chart-surface)',fill:`var(--chart-${seriesIndex(key)%5+1})`}} isAnimationActive={false}/>)}
 </LineChart>
 else if(kind==='bar')plot=<BarChart accessibilityLayer aria-labelledby={titleId} data={data} layout={horizontal?'vertical':'horizontal'} margin={{left:0,right:horizontal?valueGutter:16,top:showValues?24:12,bottom:0}}>{axes}{commonTooltip}{series.map(key=><Bar key={key} dataKey={key} name={names[key]} hide={hidden.includes(key)} shape={showValues ? (props:unknown) => { const rect=props as RectangleProps; return rect.width===0||rect.height===0?<g/>:<Rectangle {...rect}/> } : undefined} stackId={variant==='stacked'?'total':undefined} fill={`var(--chart-${seriesIndex(key)%5+1})`} activeBar={{stroke:'var(--chart-focus)',strokeWidth:2}} radius={3} isAnimationActive={false}>{showValues&&<LabelList dataKey={key} position={horizontal?'right':'top'} offset={8} fill="var(--chart-text)" fontSize={12}/>}</Bar>)}</BarChart>
 else if(kind==='area')plot=<AreaChart accessibilityLayer aria-labelledby={titleId} data={data} margin={{left:0,right:16,top:12,bottom:0}}><defs>{series.map(key=><linearGradient key={key} id={`chart-${id}-${key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={`var(--chart-${seriesIndex(key)%5+1})`} stopOpacity={.55}/><stop offset="100%" stopColor={`var(--chart-${seriesIndex(key)%5+1})`} stopOpacity={.08}/></linearGradient>)}</defs>{axes}{commonTooltip}{series.map(key=><Area key={key} name={names[key]} dataKey={key} type="natural" connectNulls={false} hide={hidden.includes(key)} stackId={variant==='stacked'?'total':undefined} fill={`url(#chart-${id}-${key})`} stroke={`var(--chart-${seriesIndex(key)%5+1})`} activeDot={{r:4,stroke:'var(--chart-surface)'}} isAnimationActive={false}/>)}</AreaChart>
 else if(kind==='pie')plot=<PieChart accessibilityLayer aria-labelledby={titleId}>{commonTooltip}{!embedded&&legend}<Pie data={pieData} dataKey="primary" nameKey="label" innerRadius={variant==='donut'?'55%':0} outerRadius={embedded?'95%':'75%'} stroke="var(--chart-surface)" activeShape={{stroke:'var(--chart-focus)',strokeWidth:2}} isAnimationActive={false}>{pieData.map(row=><Cell key={row.label} fill={row.fill}/>)}</Pie></PieChart>
 else plot=<RadarChart accessibilityLayer aria-labelledby={titleId} data={data} outerRadius="65%"><PolarGrid stroke="var(--chart-grid)"/><PolarAngleAxis dataKey="label" tick={{fill:'var(--chart-axis)',fontSize:12}}/><PolarRadiusAxis domain={[0,100]} tick={{fill:'var(--chart-axis)',fontSize:11}}/>{commonTooltip}{series.map(key=><Radar key={key} name={names[key]} dataKey={key} hide={hidden.includes(key)} stroke={`var(--chart-${seriesIndex(key)%5+1})`} fill={`var(--chart-${seriesIndex(key)%5+1})`} fillOpacity={.18} isAnimationActive={false}/>)}</RadarChart>
 return <figure className={embedded?'owned-chart owned-chart--embedded':'owned-chart'} style={{...vars,...style}} aria-labelledby={titleId} aria-busy={state==='loading'||undefined}>
  <figcaption id={titleId}>{title}{embedded?(unit&&`单位：${unit}`):<small>{unit&&<>单位：{unit}</>}</small>}</figcaption>
  {kind!=='pie'&&<div className="owned-chart__series" aria-label="显示系列">{activeSeries.map(key=><DSButton key={key} size="sm" variant="tertiary" aria-pressed={!hidden.includes(key)} onClick={()=>setHidden(current=>current.includes(key)?current.filter(x=>x!==key):[...current,key])}>
   {<svg className="owned-chart__series-sample" width="20" height="8" viewBox="0 0 20 8" aria-hidden="true" focusable="false">
    {kind==='bar'?<rect x="1" y="1" width="18" height="6" fill={`var(--chart-${seriesIndex(key)%5+1})`}/>:<line x1="0" y1="4" x2="20" y2="4" stroke={`var(--chart-${seriesIndex(key)%5+1})`} strokeWidth="2" strokeDasharray={lineStyle(key)==='dashed'?'6 4':undefined}/>}
   </svg>}{names[key]}
  </DSButton>)}</div>}
  {state==='loading'?<DSLoading label="正在加载图表"/>:state==='error'?<DSAlert tone="error" title="图表暂时无法显示">请检查数据后重试；未填充伪造数值。</DSAlert>:invalid||invalidPie||invalidRadar?<DSAlert tone="warning" title="请核对图表数据">{invalidRadar?'雷达各维度须为同一0–100尺度且有记录，请先查阅下方数据。':'数据须为有限数值；饼图不接受负数。'}</DSAlert>:!canDraw?<DSEmpty title="暂无可绘制数据" description={kind==='pie'?'没有数据或合计为零，未绘制虚假份额。':'尚未提供数据。'}/>:kind!=='pie'&&activeSeries.every(key=>hidden.includes(key))?<p role="status">已隐藏全部系列，可使用上方按钮重新显示。</p>:<div className="owned-chart__canvas" style={{height,minHeight:Math.min(height,220)}}><ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{width:640,height}}>{plot}</ResponsiveContainer></div>}
  {kind==='pie'&&!embedded&&<p className="owned-chart__note">份额分母为{demo?'已记录月份规范量':'有记录的主系列'}合计：{Number.isFinite(total)?total:'无效'} {unit}；未记录值不按零补齐。{!demo&&'缺省分类色按顺序循环五色，超过五类会复用颜色，请结合图例与数据表识别。'}</p>}
  <details className="owned-chart__data">
   <summary>查看图表数据</summary>
   {kind==='pie'&&embedded&&<p className="owned-chart__note">有记录分类合计：{Number.isFinite(total)?total:'无效'} {unit}；未记录值不按零补齐。缺省分类色循环五色，结合类别名称和精确数据识别。</p>}
     <StaticTable label={title}>
    <caption>{title}{demo?'（演示）':''}</caption>
    <thead><tr>
     <th scope="col">{demo?(kind==='radar'?'维度':'月份'):'类别'}</th>
     {activeSeries.map(key=><th key={key} scope="col">{names[key]}{unitLabel}</th>)}
    </tr></thead>
    <tbody>{(state==='empty'?[]:data).map(row=><tr key={row.label}>
     <th scope="row">{row.label}</th>
     {activeSeries.map(key=><td key={key}>{row[key]===null||row[key]===undefined?'未记录':String(row[key])}</td>)}
    </tr>)}</tbody>
   </StaticTable>
  </details>
 </figure>
}
export function DSLineChart(props:DSLineChartProps){return <Chart {...props} kind="line"/>}
export function DSBarChart(props:DSBarChartProps){return <Chart {...props} kind="bar"/>}
export function DSAreaChart(props:DSAreaChartProps){return <Chart {...props} kind="area"/>}
export function DSPieChart(props:DSPieChartProps){return <Chart {...props} kind="pie"/>}
export function DSRadarChart(props:DSRadarChartProps){return <Chart {...props} kind="radar"/>}

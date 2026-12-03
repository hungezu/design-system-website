import {ChartFrame,formatValue,shortLabel,type AnalyticalChartProps} from './shared'
export interface FunnelDatum{label:string;value:number}
export interface DSFunnelChartProps extends AnalyticalChartProps{data?:FunnelDatum[];unit?:string}
export function DSFunnelChart({data=[],unit='',title='阶段处理量',...props}:DSFunnelChartProps){
 const invalid=data.some(row=>!Number.isFinite(row.value)||row.value<0),max=Math.max(1,...data.map(row=>row.value)),step=56,h=Math.max(200,data.length*step+24)
 const labels=data.map(row=>`${row.label}：${row.value}${unit}`)
 return <ChartFrame {...props} title={title} description="阶段按输入顺序展示，宽度表示计数，不自动排序。" invalid={invalid} empty={!data.length} labels={labels} columns={['阶段',`数量${unit?`（${unit}）`:''}`]} rows={data.map(row=>[row.label,String(row.value)])}>{(active,activate,layout)=>{const plotHeight=Math.max(h,layout.height),center=layout.width/2+10,span=layout.width-340;return <svg width={layout.width} height={plotHeight} viewBox={`0 0 ${layout.width} ${plotHeight}`} role="img" aria-label={`${title}，各阶段计数`}>
   {data.map((row,index)=>{const top=row.value/max*span,bottom=(data[index+1]?.value??row.value)/max*span,py=index*step+12;return <g key={index} className="analytical-mark" data-active={index===active||undefined} onMouseEnter={()=>activate(index)} onClick={()=>activate(index)}><title>{labels[index]}</title><text x={140} y={py+26} textAnchor="end">{shortLabel(row.label,9)}</text>{row.value===0?<line x1={center-5} x2={center+5} y1={py+24} y2={py+24} className="analytical-zero"/>:<polygon points={`${center-top/2},${py} ${center+top/2},${py} ${center+bottom/2},${py+44} ${center-bottom/2},${py+44}`} fill={`var(--chart-${index%5+1})`} fillOpacity={.7} stroke="var(--chart-text)" strokeWidth={index===active?2:0}/>}<text x={layout.width-130} y={py+26}>{formatValue(row.value)}{unit}</text></g>})}
 </svg>}}</ChartFrame>
}

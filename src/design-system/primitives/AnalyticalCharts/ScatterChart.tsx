import {ChartFrame,formatValue,scale,type AnalyticalChartProps} from './shared'
export interface ScatterDatum{id:string;label:string;x:number;y:number;size?:number}
export interface DSScatterChartProps extends AnalyticalChartProps{data?:ScatterDatum[];xLabel?:string;yLabel?:string;sizeLabel?:string}
export function DSScatterChart({data=[],title='散点分布',xLabel='X',yLabel='Y',sizeLabel='规模',...props}:DSScatterChartProps){
 const invalid=new Set(data.map(row=>row.id)).size!==data.length||data.some(row=>!row.id||!Number.isFinite(row.x)||!Number.isFinite(row.y)||row.size!==undefined&&(!Number.isFinite(row.size)||row.size<0))
 const maxSize=Math.max(1,...data.map(row=>row.size??0)),bubble=data.some(row=>row.size!==undefined)
 const labels=data.map(row=>`${row.label}：${xLabel} ${row.x}，${yLabel} ${row.y}${row.size===undefined?'':`，${sizeLabel} ${row.size}`}`)
 return <ChartFrame {...props} title={title} invalid={invalid} empty={!data.length} labels={labels} columns={['项目',xLabel,yLabel,...(bubble?[sizeLabel]:[])]} rows={data.map(row=>[row.label,String(row.x),String(row.y),...(bubble?[row.size===undefined?'未提供':String(row.size)]:[])])}>{(active,activate,layout)=>{const x=scale(data.map(row=>row.x),64,layout.width-70),y=scale(data.map(row=>row.y),layout.height-52,24);return <svg width={layout.width} height={layout.height} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={`${title}，${xLabel}与${yLabel}${bubble?'，圆面积代表'+sizeLabel:''}`}>
   {y.ticks.map((value,index)=><g key={index}><line x1={64} x2={layout.width-70} y1={y.map(value)} y2={y.map(value)} className="analytical-grid"/><text x={56} y={y.map(value)+4} textAnchor="end">{formatValue(value)}</text></g>)}
   {x.ticks.map((value,index)=><text key={index} x={x.map(value)} y={layout.height-32} textAnchor="middle">{formatValue(value)}</text>)}<text x={layout.width/2} y={layout.height-6} textAnchor="middle">{xLabel}</text><text x={10} y={14}>{yLabel}</text>
   {data.map((row,index)=>{const radius=row.size===undefined?6:Math.sqrt(row.size/maxSize)*20;return <g key={row.id} className="analytical-mark" data-active={index===active||undefined} onMouseEnter={()=>activate(index)} onClick={()=>activate(index)}><title>{labels[index]}</title>{radius===0?<path d={`M${x.map(row.x)-4},${y.map(row.y)-4}l8,8m-8,0l8,-8`} className="analytical-zero"/>:<circle cx={x.map(row.x)} cy={y.map(row.y)} r={radius} fill="var(--chart-1)" fillOpacity={.6} stroke="var(--chart-1)" strokeWidth={index===active?3:1}/>}</g>})}
 </svg>}}</ChartFrame>
}

import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { StaticTable } from '../Table'
import { usePreviewVariables } from '../../theme/preview-context'
import { chartThemeVariables } from '../Charts/chart-theme'
import './MetricCharts.css'

export interface MetricChartProps {
  title: string
  unit?: string
  state?: 'ready' | 'loading' | 'empty' | 'error'
  className?: string
  style?: CSSProperties
}

export interface DSBoxPlotDatum { label: string; min: number; q1: number; median: number; q3: number; max: number }
export interface DSTreemapDatum { label: string; value: number; group?: string }
export interface DSBulletDatum { label: string; value: number; target: number }
export interface DSSparklineDatum { label: string; value: number }
export interface DSBoxPlotChartProps extends MetricChartProps { data: readonly DSBoxPlotDatum[] }
export interface DSTreemapChartProps extends MetricChartProps { data: readonly DSTreemapDatum[] }
export interface DSBulletChartProps extends MetricChartProps { data: readonly DSBulletDatum[]; min?: number; max: number; thresholds?: readonly number[] }
export interface DSSparklineChartProps extends MetricChartProps { data: readonly DSSparklineDatum[] }

const format = new Intl.NumberFormat('zh-CN', {maximumSignificantDigits: 21})
const textValue = (n: number) => format.format(n)
const unitValue = (n: number, unit?: string) => unit ? textValue(n) + ' ' + unit : textValue(n)

function position(value: number, low: number, high: number) {
  if (low === high) return .5
  const scale = Math.max(Math.abs(low), Math.abs(high))
  return (value / scale - low / scale) / (high / scale - low / scale)
}

interface FrameProps extends MetricChartProps {
  hasData: boolean
  invalid?: string
  columns: string[]
  rows: readonly (readonly (string | number)[])[]
  children?: (active:number|null)=>ReactNode
}
function ChartFrame({title, unit, className, style, state, hasData, invalid, columns, rows, children}: FrameProps) {
  const titleId = useId()
  const vars = usePreviewVariables()
  const [inspected,setInspected] = useState<number|null>(null)
  const active = inspected===null || !rows.length ? null : Math.min(inspected,rows.length-1)
  let status = ''
  if (state === 'loading') status = '正在加载图表数据…'
  else if (state === 'error') status = '图表数据未能加载。'
  else if (state === 'empty' || !hasData) status = '暂无数据'
  else if (invalid) status = invalid
  return <figure className={['metric-chart', className].filter(Boolean).join(' ')} style={{...chartThemeVariables({...vars,...style}),...style}} aria-labelledby={titleId} aria-describedby={unit ? titleId+'-unit' : undefined} aria-busy={state === 'loading'}>
    <figcaption><span id={titleId}>{title}</span>{unit && <small id={titleId+'-unit'}>单位 · {unit}</small>}</figcaption>
    {status ? <p className="metric-chart__status" role="status">{status}</p> : <>
      <div className="metric-chart__plot" role="group" aria-labelledby={titleId} aria-describedby={titleId+'-keys'} tabIndex={0}
        onFocus={()=>setInspected(n=>n??0)} onBlur={()=>setInspected(null)}
        onPointerOver={event=>{
          const target=(event.target as Element).closest('[data-metric-index]')
          if(target)setInspected(Number(target.getAttribute('data-metric-index')))
        }}
        onPointerLeave={event=>{if(event.currentTarget!==document.activeElement)setInspected(null)}}
        onKeyDown={event=>{
          const next=active??0
          let index:number
          switch(event.key){
            case 'ArrowRight':case 'ArrowDown': index=Math.min(next+1,rows.length-1);break
            case 'ArrowLeft':case 'ArrowUp': index=Math.max(next-1,0);break
            case 'Home':index=0;break
            case 'End':index=rows.length-1;break
            default:return
          }
          event.preventDefault();setInspected(index)
        }}>
        {children?.(active)}
      </div>
      <span id={titleId+'-keys'} className="metric-chart__sr">方向键读相邻数据，Home 与 End 读首末项。</span>
      <output className="metric-chart__readout" aria-live="polite">{active!==null&&rows[active].map((value,i)=>i?columns[i]+' '+(typeof value==='number'?textValue(value):value):value).join(' · ')}</output>
      <details className="metric-chart__data"><summary aria-label={`查看${title}数据表`}>查看图表数据</summary>
        <StaticTable label={title + '明细'}><caption>{title}{unit && '（' + unit + '）'}</caption>
          <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index}><th scope="row">{row[0]}</th>
            {row.slice(1).map((cell, col) => <td key={col}>{typeof cell === 'number' ? textValue(cell) : cell}</td>)}</tr>)}</tbody>
        </StaticTable>
      </details>
    </>}
  </figure>
}

export function DSBoxPlotChart({data, ...props}: DSBoxPlotChartProps) {
  const rows = data.map(d => [d.label, d.min, d.q1, d.median, d.q3, d.max])
  const valid = data.every(d => {
    const values = [d.min, d.q1, d.median, d.q3, d.max]
    return values.every((v, i) => Number.isFinite(v) && (!i || values[i - 1] <= v))
  })
  const low = data.reduce((n, d) => Math.min(n, d.min), Infinity)
  const high = data.reduce((n, d) => Math.max(n, d.max), -Infinity)
  const x = (v: number) => 6 + position(v, low, high) * 388
  return <ChartFrame {...props} hasData={!!data.length} invalid={!valid ? '五数摘要须为有限数值，并按最小值至最大值排列。' : undefined}
    columns={['分组','最小值','下四分位','中位数','上四分位','最大值']} rows={rows}>
    {active => valid && <><div className="metric-chart__rows">{data.map((row, index) =>
      <div className="metric-chart__row" key={index} data-metric-index={index} data-active={active===index||undefined}>
        <div className="metric-chart__row-label"><span>{row.label}</span><strong>中位 {unitValue(row.median, props.unit)}</strong></div>
        <svg className="metric-chart__strip" viewBox="0 0 400 32" preserveAspectRatio="none" role="img" aria-label={row.label + '，五数摘要 ' + [row.min,row.q1,row.median,row.q3,row.max].map(textValue).join('、')}>
          <line className="metric-chart__mark" x1={x(row.min)} x2={x(row.max)} y1="16" y2="16"/>
          {[x(row.min),x(row.max)].map((v,i) => <line key={i} className="metric-chart__mark" x1={v} x2={v} y1="10" y2="22"/>)}
          <rect className="metric-chart__box" x={x(row.q1)} width={x(row.q3)-x(row.q1)} y="6" height="20"/>
          <line className="metric-chart__median" x1={x(row.median)} x2={x(row.median)} y1="4" y2="28"/>
        </svg>
      </div>)}</div><div className="metric-chart__limits"><span>{textValue(low)}</span><span>{textValue(high)}</span></div></>}
  </ChartFrame>
}

// Bisect the larger dimension near the cumulative half. Splitting by weight
// preserves exact part-to-whole area at both the group and item levels.
type Bounds = {x: number; y: number; w: number; h: number}
function partition<T extends {weight:number}>(items: readonly T[], bounds: Bounds): Array<{item:T; bounds:Bounds}> {
  if (!items.length) return []
  if (items.length === 1) return [{item:items[0], bounds}]
  const total = items.reduce((n,d) => n+d.weight, 0)
  let cut = 1, weight = items[0].weight
  while (cut < items.length-1 && Math.abs(weight + items[cut].weight-total/2) < Math.abs(weight-total/2)) weight += items[cut++].weight
  const ratio = weight/total
  const {x,y,w,h} = bounds
  const first = w >= h ? {x,y,w:w*ratio,h} : {x,y,w,h:h*ratio}
  const second = w >= h ? {x:x+first.w,y,w:w-first.w,h} : {x,y:y+first.h,w,h:h-first.h}
  return [...partition(items.slice(0,cut),first), ...partition(items.slice(cut),second)]
}

export function DSTreemapChart({data, ...props}: DSTreemapChartProps) {
  const total = data.reduce((n,d) => n+d.value, 0)
  const valid = Number.isFinite(total) && data.every(d => Number.isFinite(d.value) && d.value >= 0)
  const groups = new Map<string, Array<{index:number; weight:number}>>()
  data.forEach((d,index) => {
    if (!valid || !d.value) return
    const key = d.group ?? ''
    const entries = groups.get(key) ?? []
    entries.push({index,weight:d.value})
    groups.set(key,entries)
  })
  const groupAreas = partition([...groups.values()].map(entries => ({entries,weight:entries.reduce((n,d)=>n+d.weight,0)})),{x:0,y:0,w:100,h:55})
  const tiles = groupAreas.flatMap(group => partition(group.item.entries,group.bounds))
  const tileStyle = (b:Bounds) => ({left:b.x+'%',top:b.y/55*100+'%',width:b.w+'%',height:b.h/55*100+'%'})
  const pct = (v:number) => total ? new Intl.NumberFormat('zh-CN',{style:'percent',maximumFractionDigits:1}).format(v/total) : '—'
  return <ChartFrame {...props} hasData={!!data.length} invalid={!valid ? '面积值须为非负有限数，且合计须在可表示范围内。' : undefined}
    columns={['项目','分组','值','占比']} rows={data.map(d=>[d.label,d.group||'—',d.value,pct(d.value)])}>
    {active=><>{!!tiles.length && <div className="metric-chart__treemap" aria-hidden="true">{tiles.map(({item,bounds:b})=>
      <div key={item.index} data-metric-index={item.index} data-active={active===item.index||undefined} className="metric-chart__tile" style={{...tileStyle(b),color:'var(--chart-'+(item.index%5+1)+', var(--brand-primary))'}}>
        <span>{item.index+1}</span>
      </div>)}{groupAreas.length>1 && groupAreas.map(({bounds},i)=><div key={i} className="metric-chart__tree-group" style={tileStyle(bounds)}/>)}</div>}
    {!total && <p className="metric-chart__status">合计为 0，当前无可绘制面积。</p>}
    <ol className="metric-chart__legend">{data.map((d,i)=><li key={i} data-metric-index={i} data-active={active===i||undefined}>
      <span>{d.group && d.group + ' / '}{d.label}</span><strong>{unitValue(d.value,props.unit)} · {pct(d.value)}</strong>
    </li>)}</ol></>}
  </ChartFrame>
}

export function DSBulletChart({data, min=0, max, thresholds=[], ...props}: DSBulletChartProps) {
  const valid = Number.isFinite(min) && Number.isFinite(max) && min < max &&
    thresholds.every((t,i)=>Number.isFinite(t) && t > (i ? thresholds[i-1] : min) && t < max) &&
    data.every(d=>[d.value,d.target].every(n=>Number.isFinite(n) && n>=min && n<=max))
  const x = (n:number) => 3 + position(n,min,max)*394
  const base = x(Math.max(min, Math.min(max, 0)))
  const bands = [min,...thresholds,max]
  return <ChartFrame {...props} hasData={!!data.length} invalid={!valid ? '请核对量程、递增的分段值及范围内的实际值与目标。' : undefined}
    columns={['指标','实际值','目标','量程','分段界限']} rows={data.map(d=>[d.label,d.value,d.target,textValue(min)+' – '+textValue(max),thresholds.map(textValue).join('、')||'—'])}>
    {active=>valid && <><div className="metric-chart__rows">{data.map((d,i)=><div className="metric-chart__row" key={i} data-metric-index={i} data-active={active===i||undefined}>
      <div className="metric-chart__row-label"><span>{d.label}</span><strong>实际 {unitValue(d.value,props.unit)} · 目标 {unitValue(d.target,props.unit)}</strong></div>
      <svg className="metric-chart__strip" viewBox="0 0 400 32" preserveAspectRatio="none" role="img" aria-label={d.label+'，实际 '+textValue(d.value)+'，目标 '+textValue(d.target)}>
        {bands.slice(1).map((v,j)=><rect key={j} x={x(bands[j])} width={x(v)-x(bands[j])} y="6" height="20" fill="currentColor" fillOpacity={.08+.18*(j/Math.max(1,bands.length-2))}/>)}
        <rect className="metric-chart__measure" x={Math.min(base,x(d.value))} width={Math.abs(base-x(d.value))} y="12" height="8"/>
        <line className="metric-chart__target" x1={x(d.target)} x2={x(d.target)} y1="3" y2="29"/>
      </svg>
    </div>)}</div><div className="metric-chart__limits"><span>{textValue(min)}</span><span>{textValue(max)}</span></div></>}
  </ChartFrame>
}

export function DSSparklineChart({data, ...props}: DSSparklineChartProps) {
  const valid = data.every(d=>Number.isFinite(d.value))
  const last = data.at(-1)
  const previous = data.at(-2)
  const low = data.reduce((n,d)=>Math.min(n,d.value),Infinity)
  const high = data.reduce((n,d)=>Math.max(n,d.value),-Infinity)
  const points = valid ? data.map((d,i)=>({x:data.length===1?80:4+i/(data.length-1)*152,y:40-position(d.value,low,high)*36})) : []
  const end = points.at(-1)
  let trend = '仅有一个时间点'
  if (previous && last) trend = last.value===previous.value ? '与上期持平' : last.value>previous.value ? '较上期上升' : '较上期下降'
  return <ChartFrame {...props} hasData={!!data.length} invalid={!valid ? '趋势序列包含非有限数值。' : undefined}
    columns={['时间','值']} rows={data.map(d=>[d.label,d.value])}>
    {active=>last && end && <div className="metric-chart__spark">
      <div><span>{last.label}</span><strong>{unitValue(last.value,props.unit)}</strong><span>{trend}</span></div>
      <svg viewBox="0 0 160 44" role="img" aria-label={props.title+'，'+trend}>
        <polyline className="metric-chart__mark" points={points.map(p=>p.x+','+p.y).join(' ')} fill="none"/>
        <circle className="metric-chart__measure" cx={end.x} cy={end.y} r="3"/>
        {active!==null&&<circle className="metric-chart__point" cx={points[active].x} cy={points[active].y} r="3"/>}
        {points.map((point,i)=>{
          const left=i?(points[i-1].x+point.x)/2:0
          const right=i+1<points.length?(points[i+1].x+point.x)/2:160
          return <rect key={i} data-metric-index={i} aria-hidden="true" x={left} y="0" width={right-left} height="44" fill="transparent"/>
        })}
      </svg>
    </div>}
  </ChartFrame>
}

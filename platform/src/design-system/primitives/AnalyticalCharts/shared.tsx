import {useId,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {usePreviewVariables} from '../../theme/preview-context'
import {chartThemeVariables} from '../Charts/chart-theme'
import {DSAlert,DSEmpty,DSLoading} from '../Feedback'
import {StaticTable} from '../Table'
import './AnalyticalCharts.css'
export interface AnalyticalChartProps{title?:string;description?:string;state?:'ready'|'loading'|'empty'|'error';height?:number;style?:CSSProperties}
export const formatValue=(value:number)=>new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:6}).format(value)
export const shortLabel=(label:string,limit=14)=>Array.from(label).length>limit?Array.from(label).slice(0,limit).join('')+'…':label
export function scale(values:number[],from:number,to:number){let low=Math.min(0,...values),high=Math.max(0,...values);if(low===high){low-=1;high+=1}const magnitude=Math.max(Math.abs(low),Math.abs(high),1),span=high/magnitude-low/magnitude;return {low,high,map:(value:number)=>from+(value/magnitude-low/magnitude)/span*(to-from),ticks:Array.from({length:5},(_,i)=>(low/magnitude+span*i/4)*magnitude)}}
export interface ChartLayout {width:number;height:number}
export function ChartFrame({title='分析图表',description,state='ready',height=300,style,invalid=false,empty=false,columns,rows,labels,children}:AnalyticalChartProps&{invalid?:boolean;empty?:boolean;columns:string[];rows:ReactNode[][];labels:string[];children:(active:number,activate:(index:number)=>void,layout:ChartLayout)=>ReactNode}){
 const vars=usePreviewVariables(),id=useId(),[active,setActive]=useState(0)
 const plotRef=useRef<HTMLDivElement>(null),[width,setWidth]=useState(720)
 const plotHeight=Math.max(180,Number.isFinite(height)?height:300)
 const current=Math.min(active,Math.max(0,labels.length-1)),ready=state==='ready'&&!invalid&&!empty
 useLayoutEffect(()=>{
   const plot=plotRef.current
   if(!plot)return
   const measure=()=>{const available=plot.getBoundingClientRect().width;if(available>0)setWidth(Math.max(640,available))}
   measure()
   const observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(measure)
   observer?.observe(plot)
   window.addEventListener('resize',measure)
   return()=>{observer?.disconnect();window.removeEventListener('resize',measure)}
 },[ready])
 return <figure className="owned-analytical-chart" style={{...chartThemeVariables({...vars,...style}),...style}}>
   <figcaption id={`${id}-title`}>{title}{description&&<small>{description}</small>}</figcaption>
   {state==='loading'?<DSLoading label={`${title}加载中`}/>:state==='error'?<DSAlert title="图表加载失败" tone="error">无法取得图表数据，请检查数据来源后重新发起请求。</DSAlert>:invalid?<DSAlert title="图表数据不可用" tone="error">请检查数值、分类和数据范围。</DSAlert>:state==='empty'||empty?<DSEmpty title="暂无图表数据"/>:<>
     <p id={`${id}-keys`} className="owned-analytical-chart__hint">方向键逐项查看，Home / End 跳至首末项；完整数值见数据表。</p>
     <div ref={plotRef} className="owned-analytical-chart__plot" role="group" tabIndex={0} aria-labelledby={`${id}-title`} aria-describedby={`${id}-keys ${id}-value`} style={{minHeight:plotHeight}} onKeyDown={event=>{const offset=event.key==='ArrowRight'||event.key==='ArrowDown'?1:event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:0;if(offset||event.key==='Home'||event.key==='End'){event.preventDefault();setActive(event.key==='Home'?0:event.key==='End'?labels.length-1:Math.max(0,Math.min(labels.length-1,current+offset)));const plot=event.currentTarget;requestAnimationFrame(()=>{if(plot.isConnected)plot.querySelector('[data-active]')?.scrollIntoView?.({block:'nearest',inline:'nearest'})})}}}>
       {children(current,setActive,{width,height:plotHeight})}
     </div>
     <p role="status" aria-atomic="true" id={`${id}-value`} className="owned-analytical-chart__value">{labels[current]}</p>
   </>}
   {ready&&<details className="owned-analytical-chart__data"><summary aria-label={`查看${title}数据表`}>查看图表数据</summary><StaticTable label={`${title}数据表`}><caption>{title}完整数据</caption><thead><tr>{columns.map((column,index)=><th key={index} scope="col">{column}</th>)}</tr></thead><tbody>{rows.map((row,index)=><tr key={index}>{row.map((value,column)=>column===0?<th key={column} scope="row">{value}</th>:<td key={column}>{value}</td>)}</tr>)}</tbody></StaticTable></details>}
 </figure>
}

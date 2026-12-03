import { useState } from 'react'
import { DSBoxPlotChart, DSBulletChart, DSHeatmapChart, DSNumberField, DSQRCode, DSScatterChart, DSSelect, DSSparklineChart, DSStack, DSStatistic, DSTreemapChart, DSTypography, DSWatermark } from '../../runtime'

const groups = [{ value:'all', label:'全部分类' }, { value:'documents', label:'资料' },
  { value:'applications', label:'业务应用' }, { value:'configuration', label:'配置' }]
const views = [
  {value:'sparkline',label:'按日趋势'}, {value:'heatmap',label:'按日与分类比较'}, {value:'scatter',label:'处理量与失败量'},
  {value:'treemap',label:'处理结果构成'}, {value:'box',label:'每日数量分布'}, {value:'bullet',label:'每日目标对照'},
]
type EventRecord = {day:string;category:string;outcome:'success'|'failed'}
const sampleEvents: EventRecord[] = [
  {day:'2026-11-01',category:'documents',outcome:'success'}, {day:'2026-11-01',category:'documents',outcome:'failed'},
  {day:'2026-11-02',category:'applications',outcome:'success'},
]
function quantile(sorted:number[], fraction:number) {
  const at=(sorted.length-1)*fraction
  return sorted[Math.floor(at)] + (sorted[Math.ceil(at)]-sorted[Math.floor(at)])*(at-Math.floor(at))
}
export default function ReportReceipt({events=sampleEvents}: {events?:readonly EventRecord[]}) {
  const [category,setCategory] = useState('all')
  const [view,setView] = useState('sparkline')
  const [goal,setGoal] = useState(6)
  const group = groups.find(item => item.value === category)!
  const days=Array.from({length:7},(_,n)=>'2026-11-0'+(n+1))
  const rows=events.filter(row=>days.includes(row.day)&&(category==='all'||row.category===category))
  const failed=rows.filter(row=>row.outcome==='failed').length
  const byDay=days.map(day=>({label:day.slice(5),value:rows.filter(row=>row.day===day).length}))
  const series=groups.slice(1).filter(g=>category==='all'||category===g.value)
  const receipt = '11 月 1–7 日 · ' + group.label + ' · 处理 ' + rows.length + ' 条，其中失败 ' + failed + ' 条'
  return <DSStack><DSStack direction="row" style={{flexWrap:'wrap'}}>
    <DSSelect label="摘要范围" options={groups} value={category} onChange={setCategory} />
    <DSSelect label="分析视图" options={views} value={view} onChange={setView} /></DSStack>
    <DSWatermark text="报告预览"><DSStack direction="row" align="center" style={{flexWrap:'wrap',padding:'var(--spacing-16)'}}>
      <DSStatistic label="处理量" value={rows.length} unit="条" /><DSStatistic label="失败数" value={failed} unit="条" />
      <DSQRCode label={'扫码读取' + group.label + '处理摘要'} value={receipt} size={112} />
    </DSStack></DSWatermark>
    {view==='sparkline'&&<DSSparklineChart title="每日处理量" unit="条" data={byDay}/>}
    {view==='heatmap'&&<DSHeatmapChart title="各分类每日处理量" unit="条" xLabels={byDay.map(day=>day.label)} yLabels={series.map(g=>g.label)}
      data={series.flatMap(g=>days.map(day=>({x:day.slice(5),y:g.label,value:rows.filter(r=>r.day===day&&r.category===g.value).length})))}/>}
    {view==='scatter'&&<DSScatterChart title="每日处理量与失败量" xLabel="处理量（条）" yLabel="失败量（条）"
      data={days.map((day,i)=>({id:day,label:day.slice(5),x:byDay[i].value,y:rows.filter(r=>r.day===day&&r.outcome==='failed').length}))}/>}
    {view==='treemap'&&<DSTreemapChart title="各分类的成功与失败数" unit="条" data={series.flatMap(g=>(['success','failed'] as const).map(outcome=>({
      group:g.label,label:g.label+' · '+(outcome==='success'?'成功':'失败'),value:rows.filter(r=>r.category===g.value&&r.outcome===outcome).length
    })))}/>}
    {view==='box'&&<DSBoxPlotChart title="七天处理量分布（须线为最小值和最大值）" unit="条" data={series.map(g=>{
      const counts=days.map(day=>rows.filter(r=>r.day===day&&r.category===g.value).length).sort((a,b)=>a-b)
      return {label:g.label,min:counts[0],q1:quantile(counts,.25),median:quantile(counts,.5),q3:quantile(counts,.75),max:counts[counts.length-1]}
    })}/>}
    {view==='bullet'&&<><DSNumberField label="每日目标（条）" minValue={1} maxValue={100} value={goal} onChange={v=>{if(Number.isFinite(v))setGoal(v)}}/>
      <DSBulletChart title="实际处理量与目标" unit="条" max={Math.max(goal,...byDay.map(day=>day.value))}
        data={byDay.map(day=>({...day,target:goal}))}/></>}
    <DSTypography copyText={receipt}>{receipt}</DSTypography>
  </DSStack>
}

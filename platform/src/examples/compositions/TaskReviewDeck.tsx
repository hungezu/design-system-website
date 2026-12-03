import { useState } from 'react'
import { DSFunnelChart, DSSelect, DSStack, DSStickyTool, DSSwiper, DSWaterfallChart } from '../../runtime'

const tasks = [{id:'scope',name:'核对适用范围'}, {id:'copy',name:'复核页面文案'}, {id:'deliver',name:'校验交付资料'}]
export default function TaskReviewDeck() {
  const [index,setIndex]=useState(0)
  const [done,setDone]=useState<string[]>([])
  const [delivered,setDelivered]=useState<string[]>([])
  const [view,setView]=useState('remaining')
  const current=tasks[index].id
  return <DSStack><DSSwiper label="待复核任务" index={index} onIndexChange={setIndex}
    slides={tasks.map(task=>({id:task.id,label:task.name,content:<div><strong>{task.name}</strong><p>{done.includes(task.id)?'已复核':'待复核'}</p></div>}))}/>
    <DSStickyTool label="当前任务操作" actions={[{id:'mark',label:done.includes(current)?'撤销复核':'标记已复核',
      onPress:()=>{setDone(previous=>previous.includes(current)?previous.filter(id=>id!==current):[...previous,current]);setDelivered(previous=>previous.filter(id=>id!==current))}},
      {id:'deliver',label:'确认交接',disabled:!done.includes(current)||delivered.includes(current),onPress:()=>setDelivered([...delivered,current])}]} />
    <span role="status">已复核 {done.length} / {tasks.length} 项</span>
    <DSSelect label="任务统计" value={view} onChange={setView} options={[{value:'remaining',label:'剩余工作量'},{value:'funnel',label:'交接进度'}]}/>
    {view==='funnel'?<DSFunnelChart title="从创建到交接" unit="项" data={[{label:'已创建',value:tasks.length},{label:'已复核',value:done.length},{label:'已交接',value:delivered.length}]}/>:
      <DSWaterfallChart title="待复核任务变化" unit="项" data={[{label:'期初任务',kind:'total',value:tasks.length},{label:'本次已复核',value:-done.length},{label:'剩余待办',kind:'total'}]}/>}
  </DSStack>
}

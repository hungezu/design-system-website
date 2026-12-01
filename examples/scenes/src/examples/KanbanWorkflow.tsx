import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Button as AriaButton,DropIndicator,GridList,GridListItem,isTextDropItem,useDragAndDrop} from 'react-aria-components'
import {DSAlert,DSButton,DSDrawer,DSEmpty,DSSelect,DSInput} from "@design-workspace/scene-generation-sample"
import type {WorkflowSnapshot} from "./workflow-snapshot"
import {kanbanSeed,kanbanStages,moveKanbanTasks,type KanbanStage,type KanbanTask} from './kanban-model'
import './kanban-workflow.css'

type MoveTarget={id:string;position:'before'|'after'|'on'}
interface Props {settingsTarget?:HTMLElement|null;variant?:string;onSnapshot?:(snapshot:WorkflowSnapshot)=>void}
interface ColumnProps {stage:typeof kanbanStages[number];tasks:KanbanTask[];disabled:boolean;move:(ids:string[],stage:KanbanStage,target?:MoveTarget)=>void;open:(id:string)=>void}
function KanbanColumn({stage,tasks,disabled,move,open}:ColumnProps){
 const {dragAndDropHooks}=useDragAndDrop<KanbanTask>({
  isDisabled:disabled,
  getItems:keys=>[...keys].map(key=>({'application/x-workspace-kanban-task':String(key),'text/plain':tasks.find(t=>t.id===key)?.title??String(key)})),
  acceptedDragTypes:['application/x-workspace-kanban-task'],getDropOperation:()=>disabled?'cancel':'move',
  onReorder:e=>move([...e.keys].map(String),stage.id,{id:String(e.target.key),position:e.target.dropPosition}),
  onInsert:async e=>{const ids=await Promise.all(e.items.filter(isTextDropItem).map(item=>item.getText('application/x-workspace-kanban-task')));move(ids,stage.id,{id:String(e.target.key),position:e.target.dropPosition})},
  onRootDrop:async e=>{const ids=await Promise.all(e.items.filter(isTextDropItem).map(item=>item.getText('application/x-workspace-kanban-task')));move(ids,stage.id)},
  renderDropIndicator:target=><DropIndicator target={target} className="kanban-drop-indicator"/>,
 })
 return <section className="kanban-column" aria-label={stage.name}><header><h3>{stage.name}</h3><span>{tasks.length} 项</span></header>
  <GridList aria-label={`${stage.name}任务`} items={tasks} selectionMode="none" dragAndDropHooks={dragAndDropHooks} className="kanban-column__items" renderEmptyState={()=><p className="kanban-empty-column">暂无任务，可移入此阶段</p>}>
   {task=><GridListItem id={task.id} textValue={task.title} className="kanban-task" data-task-id={task.id}>
    <div className="kanban-task__heading"><AriaButton slot="drag" className="kanban-drag-handle" aria-label={`拖动${task.title}`} isDisabled={disabled}>⠿</AriaButton><strong>{task.title}</strong></div>
    <p>{task.owner}</p><DSButton variant="tertiary" size="sm" onClick={()=>open(task.id)}>查看详情</DSButton>
   </GridListItem>}
  </GridList>
 </section>
}
/** Local scene fixture: host services replace records and the move transaction. */
export function KanbanWorkflow({settingsTarget,variant='basic',onSnapshot}:Props){
 const [tasks,setTasks]=useState<KanbanTask[]>(()=>variant==='empty'?[]:kanbanSeed.map(t=>({...t})))
 const tasksRef=useRef(tasks),root=useRef<HTMLDivElement>(null),pendingRef=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const [pending,setPending]=useState(false),[failNext,setFailNext]=useState(variant==='error'),[error,setError]=useState(''),[feedback,setFeedback]=useState(''),[activeId,setActiveId]=useState<string|null>(null),[destination,setDestination]=useState<KanbanStage>('planned')
 const [query,setQuery]=useState('')
 const readOnly=variant==='readonly',denied=variant==='permission',disabled=readOnly||denied||pending
 const active=tasks.find(t=>t.id===activeId)
 useEffect(()=>{onSnapshot?.({location:'流程看板',phase:pending?'正在保存迁移':error?'迁移失败':readOnly?'只读':'浏览阶段任务'})},[pending,error,readOnly,onSnapshot])
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[])
 function restoreFocus(element:HTMLElement|null,id:string){requestAnimationFrame(()=>{if(element?.isConnected)element.focus();else root.current?.querySelector<HTMLElement>(`[data-task-id="${id}"] button`)?.focus()})}
 function move(ids:string[],stage:KanbanStage,target?:MoveTarget){
  if(readOnly||denied||pendingRef.current)return
  const before=tasksRef.current,origin=document.activeElement instanceof HTMLElement?document.activeElement:null
  let next:KanbanTask[]
  try{next=moveKanbanTasks(before,ids,stage,target)}catch(e){setError((e as Error).message);restoreFocus(origin,ids[0]);return}
  pendingRef.current=true;setPending(true);setError('');setFeedback('');tasksRef.current=next;setTasks(next)
  timer.current=setTimeout(()=>{
   if(failNext){tasksRef.current=before;setTasks(before);setFailNext(false);setError('迁移保存失败，已恢复原列及顺序，请重试。')}
   else setFeedback(`已更新${ids.length}项任务至${kanbanStages.find(s=>s.id===stage)?.name}`)
   pendingRef.current=false;setPending(false);restoreFocus(origin,ids[0])
  },180)
 }
 function open(id:string){const task=tasksRef.current.find(t=>t.id===id);if(task){setActiveId(id);setDestination(task.stage)}}
 if(denied)return <DSAlert tone="warning" title="没有查看流程看板的权限">请联系项目管理员；此示例不会修改权限。</DSAlert>
 return <div ref={root} className="kanban-workflow" aria-busy={pending}>
  <header className="kanban-workflow__header"><div><h2>流程看板</h2><p>按阶段浏览任务，调整任务顺序与进展。</p></div>{settingsTarget?createPortal(<><p>任务与保存均为演示数据，不连接任务服务。</p><DSButton variant="secondary" disabled={disabled||failNext} onClick={()=>setFailNext(true)}>{failNext?'下一次迁移将失败':'模拟下一次保存失败'}</DSButton></>,settingsTarget):settingsTarget===undefined?<details className="kanban-demo-settings"><summary>演练设置</summary><p>任务与保存均为演示数据，不连接任务服务。</p><DSButton variant="secondary" disabled={disabled||failNext} onClick={()=>setFailNext(true)}>{failNext?'下一次迁移将失败':'模拟下一次保存失败'}</DSButton></details>:null}</header>
  <div className="kanban-filters"><DSInput label="搜索任务" value={query} onChange={setQuery}/><DSButton variant="secondary" disabled={!query} onClick={()=>setQuery('')}>清空搜索</DSButton></div>
  <details className="kanban-help"><summary>操作帮助</summary><p>拖动手柄排序或跨列移动，Esc 取消；也可进入详情，用“移动到阶段”和上移／下移操作。</p></details>
  {readOnly&&<DSAlert tone="info" title="只读模式">可以查看详情，不能排序或迁移任务。</DSAlert>}
  {error&&<DSAlert tone="error" title="任务未移动">{error}</DSAlert>}<p role="status" aria-live="polite" className="kanban-feedback">{pending?'正在保存迁移…':feedback}</p>
  {!tasks.length&&<DSEmpty title="暂无任务" description="任务将在创建后显示于对应阶段。"/>}
  {query&&!tasks.some(t=>t.title.includes(query)||t.owner.includes(query))&&<DSEmpty title="未找到任务" description="请调整或清空搜索条件。"/>}
  <div className="kanban-board">{kanbanStages.map(stage=><KanbanColumn key={stage.id} stage={stage} tasks={tasks.filter(t=>t.stage===stage.id&&(!query||t.title.includes(query)||t.owner.includes(query)))} disabled={disabled} move={move} open={open}/>)}</div>
  <DSDrawer open={Boolean(active)} onOpenChange={value=>{if(!value)setActiveId(null)}} title="任务详情" footer={<DSButton onClick={()=>setActiveId(null)} disabled={pending}>关闭</DSButton>}>
   {active&&<div className="kanban-detail"><h3>{active.title}</h3><p>{active.id} · {active.owner}</p><p>{active.description}</p><p>当前阶段：{kanbanStages.find(s=>s.id===active.stage)?.name}</p>
    <DSSelect label="移动到阶段" value={destination} onChange={v=>setDestination(v as KanbanStage)} disabled={disabled} options={kanbanStages.map(s=>({value:s.id,label:s.name,disabled:active.stage==='done'&&s.id==='planned'}))}/>
    <DSButton variant="primary" disabled={disabled||destination===active.stage} onClick={()=>move([active.id],destination)}>确认移动</DSButton>
    <div className="kanban-detail__order"><DSButton disabled={disabled||tasks.filter(t=>t.stage===active.stage)[0]?.id===active.id} onClick={()=>{const peers=tasks.filter(t=>t.stage===active.stage),index=peers.findIndex(t=>t.id===active.id);if(index>0)move([active.id],active.stage,{id:peers[index-1].id,position:'before'})}}>在本阶段上移</DSButton><DSButton disabled={disabled||tasks.filter(t=>t.stage===active.stage).at(-1)?.id===active.id} onClick={()=>{const peers=tasks.filter(t=>t.stage===active.stage),index=peers.findIndex(t=>t.id===active.id);if(index<peers.length-1)move([active.id],active.stage,{id:peers[index+1].id,position:'after'})}}>在本阶段下移</DSButton></div>
    {error&&<DSAlert tone="error" title="保存失败">{error}</DSAlert>}<p role="status">{pending?'正在保存迁移…':feedback}</p>
   </div>}
  </DSDrawer>
 </div>
}

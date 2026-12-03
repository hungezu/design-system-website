export const kanbanStages = [{id:'planned',name:'待处理'},{id:'working',name:'进行中'},{id:'review',name:'待复核'},{id:'done',name:'已完成'}] as const
export type KanbanStage = typeof kanbanStages[number]['id']
export interface KanbanTask {id:string;title:string;owner:string;description:string;stage:KanbanStage}
export const kanbanSeed:KanbanTask[]=[
 {id:'task-1',title:'核对研究资料',owner:'研究组',description:'核对已有资料的完整性。本地演示任务，不代表服务端工作项。',stage:'planned'},
 {id:'task-2',title:'整理调研问题',owner:'内容组',description:'整理本轮需要确认的问题。',stage:'planned'},
 {id:'task-3',title:'编写分析初稿',owner:'研究组',description:'完成后移动至待复核。',stage:'working'},
 {id:'task-4',title:'确认成果记录',owner:'复核组',description:'已完成示例不能直接回到待处理，可移至待复核。',stage:'done'},
]
/** A move replaces ordering atomically; the engine supplies the insertion target. */
export function moveKanbanTasks(tasks:readonly KanbanTask[],ids:readonly string[],stage:KanbanStage,target?:{id:string;position:'before'|'after'|'on'}):KanbanTask[]{
 const moving=tasks.filter(t=>ids.includes(t.id))
 if(!moving.length)throw new Error('任务已不存在，请重新选择。')
 if(moving.some(t=>t.stage==='done'&&stage==='planned'))throw new Error('已完成任务不能直接移回待处理，请先移至待复核。')
 const result=tasks.filter(t=>!ids.includes(t.id)).map(t=>({...t}))
 const stageIndexes=result.flatMap((t,i)=>t.stage===stage?[i]:[])
 let index=stageIndexes.length?stageIndexes[stageIndexes.length-1]+1:result.length
 if(target){const found=result.findIndex(t=>t.id===target.id&&t.stage===stage);if(found>=0)index=found+(target.position==='after'?1:0)}
 result.splice(index,0,...moving.map(t=>({...t,stage})))
 return result
}

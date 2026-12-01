import seed from '../data/tree-resource-seed.json'
export interface ResourceNode {id:string;label:string;children?:ResourceNode[]}
export interface TreeResource {id:string;categoryId:string;name:string;type:string;owner:string;description:string;createdAt:string}
export type TreeMode='normal'|'tree-error'|'read-fail-next'|'save-fail-next'|'late'|'readonly'|'denied'|'invalidate-policy'|'invalidate-record'
export type ResourcePatch=Partial<Pick<TreeResource,'name'|'type'|'owner'|'description'>>
export type TreeIssue='tree-error'|'read-error'|'node-missing'|'record-missing'|'permission'|'readonly'|'conflict'|'invalid'|'save-error'
export class TreeTaskError extends Error {constructor(public code:TreeIssue,message:string){super(message)}}
const wait=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
export const resourceTypes=['数据资源','业务应用','配置项']
export function nodeRecords(nodes:readonly ResourceNode[],parentId:string|null=null):Array<{id:string;label:string;parentId:string|null}>{return nodes.flatMap(node=>[{id:node.id,label:node.label,parentId},...nodeRecords(node.children??[],node.id)])}
export function subtreeIds(nodes:readonly ResourceNode[],id:string):Set<string>|null {for(const node of nodes){if(node.id===id)return new Set(nodeRecords([node]).map(item=>item.id));const found=subtreeIds(node.children??[],id);if(found)return found}return null}
export class TreeResourceModel {
 rows:TreeResource[]=seed.resources.map(row=>({...row}));mode:TreeMode='normal';readFailure=false;saveFailure=false;private invalidated=false
 setMode(mode:TreeMode){if(this.invalidated&&mode!==this.mode)throw new TreeTaskError('invalid','失效情形请先重置模拟数据再切换。');this.mode=mode;this.readFailure=mode==='read-fail-next';this.saveFailure=mode==='save-fail-next';if(mode==='invalidate-record'){this.rows=this.rows.filter(row=>row.id!=='res-006');this.invalidated=true}if(mode==='invalidate-policy')this.invalidated=true}
 nodes():ResourceNode[]{const copy=(nodes:readonly ResourceNode[]):ResourceNode[]=>nodes.filter(node=>!(this.mode==='invalidate-policy'&&node.id==='policy')).map(node=>({...node,children:node.children?copy(node.children):undefined}));return copy(seed.nodes)}
 async loadTree(){await wait(300);if(this.mode==='tree-error')throw new TreeTaskError('tree-error','分类树读取失败。');return this.nodes()}
 async reading(nodeId:string,pagination=false){
  const fail=this.readFailure
  this.readFailure=false
  if(this.mode==='late') await wait(nodeId==='policy'?1000:nodeId==='research'?100:300)
  else if(!pagination||fail) await wait(300)
  if(this.mode==='denied')throw new TreeTaskError('permission','当前模拟条件无查看权限。')
  const ids=subtreeIds(this.nodes(),nodeId)
  if(!ids)throw new TreeTaskError('node-missing','分类已不存在。')
  if(fail)throw new TreeTaskError('read-error','本次读取失败，请重试。')
  return ids
 }
 async query(nodeId:string,keyword:string,page:number,pageSize=5,{pagination=false}={}){
  const ids=await this.reading(nodeId,pagination)
  const key=keyword.trim().toLocaleLowerCase()
  const rows=this.rows.filter(row=>ids.has(row.categoryId)&&row.name.toLocaleLowerCase().includes(key)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id))
  const validPage=Math.min(Math.max(1,page),Math.max(1,Math.ceil(rows.length/pageSize)))
  return {records:rows.slice((validPage-1)*pageSize,validPage*pageSize).map(row=>({...row})),total:rows.length,page:validPage}
 }
 async read(nodeId:string,id:string){await this.reading(nodeId);const row=this.rows.find(item=>item.id===id),ids=subtreeIds(this.nodes(),nodeId)!;if(!row||!ids.has(row.categoryId))throw new TreeTaskError('record-missing','资源已不存在。');return {...row}}
 async save(nodeId:string,id:string,base:TreeResource,patch:ResourcePatch){const fail=this.saveFailure;this.saveFailure=false;await wait(300);if(this.mode==='readonly'||this.mode==='denied')throw new TreeTaskError(this.mode==='readonly'?'readonly':'permission','当前模拟权限不允许保存，输入已保留。');const ids=subtreeIds(this.nodes(),nodeId);if(!ids)throw new TreeTaskError('node-missing','分类已不存在，输入已保留。');const row=this.rows.find(item=>item.id===id);if(!row||!ids.has(row.categoryId))throw new TreeTaskError('record-missing','资源已不存在，输入已保留。');const keys=Object.keys(patch) as Array<keyof ResourcePatch>;if(keys.some(key=>!['name','type','owner','description'].includes(key)))throw new TreeTaskError('invalid','本任务只允许编辑名称、类型、负责人和说明。');if(keys.some(key=>row[key]!==base[key]))throw new TreeTaskError('conflict','对象已变化，请核对后重新编辑。');const next={...row,...patch,name:(patch.name??row.name).trim()};if(!next.name||next.name.length>60||!resourceTypes.includes(next.type)||next.owner.length>30||next.description.length>120)throw new TreeTaskError('invalid','请检查名称（必填且≤60）、类型、负责人（≤30）和说明（≤120）。');if(fail)throw new TreeTaskError('save-error','本次本地保存失败，输入已保留，可重试。');this.rows=this.rows.map(item=>item.id===id?next:item);return {...next}}
 simulateConflict(id:string){this.rows=this.rows.map(row=>row.id===id?{...row,name:row.name+'（已由其他操作修改）'}:row)}
}

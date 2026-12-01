import {createPortal} from 'react-dom'
import {useCallback,useEffect,useMemo,useRef,useState,type CSSProperties} from 'react'
import {DSAlert,DSButton,DSDialog,DSEmpty,DSForm,DSIcon,DSInput,DSLoading,DSPagination,DSSelect,DSTable,DSTextArea,DSTree} from "@design-workspace/scene-generation-sample"
import {AppSelect} from '../components/AppSelect'
import {useUnsavedChanges} from './useUnsavedChanges'
import {captureResourceScroll,restoreResourceTaskFocus,type ResourceFocusOrigin} from './resource-focus'
import type {WorkflowSnapshot} from "./workflow-snapshot"
import {nodeRecords,resourceTypes,TreeResourceModel,TreeTaskError,type ResourceNode,type ResourcePatch,type TreeMode,type TreeResource} from './tree-resource-model'
import './examples.css'
import './tree-resource-workflow.css'

type ReadState<T>={phase:'loading'}|{phase:'error';error:TreeTaskError}|{phase:'ready';value:T}
type QueryResult=Awaited<ReturnType<TreeResourceModel['query']>>
const pageSize=5
const issue=(error:unknown)=>error instanceof TreeTaskError?error:new TreeTaskError('read-error','本地读取未完成，请重试。')
const modeLabels:Record<TreeMode,string>={normal:'正常', 'tree-error':'分类树读取失败','read-fail-next':'下一次读取失败','save-fail-next':'下一次保存失败',late:'迟到响应：政策1000ms，研究100ms',readonly:'只读',denied:'无查看权限','invalidate-policy':'使政策分类失效','invalidate-record':'使资源 res-006 失效'}
export interface TreeResourceWorkflowProps {settingsTarget?:HTMLElement|null;nodeId?:string;onNodeChange?:(id:string)=>void;scenario?:string;onSnapshot?:(snapshot:WorkflowSnapshot)=>void}
export function TreeResourceWorkflow({settingsTarget,nodeId,onNodeChange,scenario='ready',onSnapshot}:TreeResourceWorkflowProps){
 const [model,setModel]=useState(()=>{const value=new TreeResourceModel();value.setMode(scenario==='error'?'tree-error':scenario==='readonly'?'readonly':scenario==='permission'?'denied':'normal');return value})
 const [mode,setMode]=useState(model.mode),[localNode,setLocalNode]=useState('root'),[expanded,setExpanded]=useState(new Set(['root','data']))
 const selected=nodeId??localNode
 const previousNode=useRef(selected)
 const [tree,setTree]=useState<ReadState<ResourceNode[]>>({phase:'loading'}),[treeTick,setTreeTick]=useState(0)
 const [result,setResult]=useState<ReadState<QueryResult & {nodeId:string;keyword:string}>>({phase:'loading'}),[queryTick,setQueryTick]=useState(0)
 const [input,setInput]=useState(''),[keyword,setKeyword]=useState('')
 const [pageNotice,setPageNotice]=useState('')
 const currentPage=useRef(1),pageTrigger=useRef<HTMLButtonElement|null>(null)
 const [view,setView]=useState<'list'|'reading'|'detail'|'edit'>('list'),[targetView,setTargetView]=useState<'detail'|'edit'>('detail')
 const [base,setBase]=useState<TreeResource|null>(null),[draft,setDraft]=useState<TreeResource|null>(null),[readError,setReadError]=useState<TreeTaskError|null>(null),[error,setError]=useState<TreeTaskError|null>(null)
 const [pending,setPending]=useState(false),[notice,setNotice]=useState(''),[panelOpen,setPanelOpen]=useState(false)
 const [confirm,setConfirm]=useState<{run:()=>void;description:string}|null>(null),[pendingFocus,setPendingFocus]=useState<ResourceFocusOrigin|null>(null)
 const [nodeFocus,setNodeFocus]=useState<{id:string;dialog:HTMLElement}|null>(null)
 const root=useRef<HTMLElement>(null),panelToggle=useRef<HTMLButtonElement>(null),source=useRef<ResourceFocusOrigin|null>(null),querySession=useRef(0),objectSession=useRef(0),saving=useRef(false),mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;querySession.current++;objectSession.current++}},[])
 const dirty=view==='edit'&&Boolean(base&&draft&&['name','type','owner','description'].some(key=>base[key as keyof TreeResource]!==draft[key as keyof TreeResource]))
 useUnsavedChanges(dirty)
 const guard=(run:()=>void,description='返回当前分类列表')=>{if(pending)return;if(dirty)setConfirm({run,description});else run()}
 useEffect(()=>{let active=true;setTree({phase:'loading'});model.loadTree().then(nodes=>{if(!active)return;setTree({phase:'ready',value:nodes});const valid=new Set(nodeRecords(nodes).map(node=>node.id));setExpanded(keys=>new Set([...keys].filter(key=>valid.has(key))))}).catch(error=>{if(active)setTree({phase:'error',error:issue(error)})});return()=>{active=false}},[model,treeTick])
 const nodes=tree.phase==='ready'?tree.value:[],flat=useMemo(()=>nodeRecords(nodes),[nodes]),node=flat.find(item=>item.id===selected)
 useEffect(()=>{if(previousNode.current===selected)return;previousNode.current=selected;objectSession.current++;setInput('');setKeyword('');currentPage.current=1;setView('list');setBase(null);setDraft(null);setError(null);setReadError(null)},[selected])
 const readList=useCallback((requestedPage:number,pagination=false)=>{
  const session=++querySession.current
  if(pagination) setPageNotice(`正在读取第 ${requestedPage} 页…`)
  else {
   pageTrigger.current=null
   setPageNotice('')
   setResult({phase:'loading'})
  }
  model.query(selected,keyword,requestedPage,pageSize,{pagination}).then(value=>{
   if(session!==querySession.current||!mounted.current)return
   currentPage.current=value.page
   setResult({phase:'ready',value:{...value,nodeId:selected,keyword}})
   setPageNotice('')
  }).catch(error=>{
   if(session!==querySession.current||!mounted.current)return
   const failure=issue(error)
   pageTrigger.current=null
   if(pagination&&failure.code==='read-error') setPageNotice(`第 ${requestedPage} 页读取失败，请再次选择该页。`)
   else {
    setPageNotice('')
    setResult({phase:'error',error:failure})
   }
  })
 },[model,selected,keyword])
 useEffect(()=>{
  if(tree.phase!=='ready'||view!=='list')return
  readList(currentPage.current)
  return()=>{querySession.current++}
 },[readList,tree,queryTick,view])
 const changePage=(requestedPage:number)=>{
  if(requestedPage===currentPage.current)return
  const active=document.activeElement
  pageTrigger.current=active instanceof HTMLButtonElement&&root.current?.contains(active)&&active.closest('nav[aria-label="分页"]')?active:null
  readList(requestedPage,true)
 }
 useEffect(()=>{
  if(result.phase!=='ready')return
  const trigger=pageTrigger.current
  pageTrigger.current=null
  if(trigger?.disabled&&(document.activeElement===trigger||document.activeElement===document.body)){
   trigger.closest('nav')?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus()
  }
 },[result])
 useEffect(()=>{if(!pendingFocus||view!=='list'||result.phase!=='ready'||!root.current)return;return restoreResourceTaskFocus(root.current,pendingFocus,()=>setPendingFocus(null))},[pendingFocus,view,result])
 useEffect(()=>{
  if(!nodeFocus||selected!==nodeFocus.id||tree.phase!=='ready')return
  let frame=0,finished=false
  const finish=()=>{if(finished)return;finished=true;observer.disconnect();setNodeFocus(null)}
  const settle=()=>{if(finished||nodeFocus.dialog.isConnected)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   if(document.querySelector('[role="dialog"],[role="alertdialog"]')){finish();return}
   const active=document.activeElement
   if(active instanceof HTMLElement&&active!==document.body&&!nodeFocus.dialog.contains(active)){finish();return}
   const target=root.current?.querySelector<HTMLElement>('[role="treegrid"] [aria-selected="true"]');target?.focus();if(document.activeElement!==target)panelToggle.current?.focus();finish()
  })}
  const observer=new MutationObserver(settle);observer.observe(document.body,{childList:true,subtree:true});settle()
  return()=>{finished=true;observer.disconnect();cancelAnimationFrame(frame)}
 },[nodeFocus,selected,tree])
 const commitNode=(id:string)=>{const dialog=document.activeElement?.closest<HTMLElement>('[role="dialog"]');setNodeFocus(dialog?{id,dialog}:null);objectSession.current++;setPendingFocus(null);source.current=null;setInput('');setKeyword('');currentPage.current=1;setView('list');setBase(null);setDraft(null);setError(null);setReadError(null);setNotice('已切换分类，节点内查询已清除并回到第一页。');setResult({phase:'loading'});if(nodeId===undefined)setLocalNode(id);onNodeChange?.(id)}
 const selectNode=(id:string)=>{if(id!==selected)guard(()=>commitNode(id),'从“'+(node?.label??selected)+'”切换到“'+(flat.find(item=>item.id===id)?.label??id)+'”')}
 const refresh=()=>{setResult({phase:'loading'});setQueryTick(value=>value+1)}
 const returnToList=()=>{objectSession.current++;setView('list');setReadError(null);setError(null);setResult({phase:'loading'});setQueryTick(value=>value+1);setPendingFocus(source.current?{...source.current,dialog:document.activeElement?.closest<HTMLElement>('[role="dialog"]')??null}:null)}
 const read=useCallback(async(id:string,destination:'detail'|'edit',preserveDraft=false)=>{
  const session=++objectSession.current;setReadError(null);if(!preserveDraft){setTargetView(destination);setView('reading');setError(null)}
  try{const row=await model.read(selected,id);if(!mounted.current||session!==objectSession.current)return;setBase(row);if(!preserveDraft){setDraft({...row});setView(destination)}else {setError(null);setNotice('已读取最新基准，草稿保留，请核对后再保存。')}}catch(error){if(mounted.current&&session===objectSession.current){if(preserveDraft)setError(issue(error));else setReadError(issue(error))}}
 },[model,selected])
 const open=(row:TreeResource,destination:'detail'|'edit',trigger:HTMLElement)=>{setNotice('');source.current={id:row.id,index:result.phase==='ready'?result.value.records.findIndex(item=>item.id===row.id):0,trigger,dialog:null,action:destination==='edit'?'edit':undefined,restoreScroll:destination==='detail'&&root.current?captureResourceScroll(root.current,trigger):undefined};void read(row.id,destination)}
 const save=async()=>{
  if(!base||!draft||pending||saving.current)return
  saving.current=true;setPending(true);setError(null)
  const patch:ResourcePatch={};for(const key of ['name','type','owner','description'] as const)if(draft[key]!==base[key])patch[key]=draft[key]
  try{const saved=await model.save(selected,base.id,base,patch);if(!mounted.current)return;setBase(saved);setDraft({...saved});setNotice(saved.name.toLocaleLowerCase().includes(keyword.trim().toLocaleLowerCase())?'资源已在本地保存。':'资源已在本地保存，已移出当前查询结果；条件保持。');returnToList()}catch(error){if(mounted.current)setError(issue(error))}finally{saving.current=false;if(mounted.current)setPending(false)}
 }
 const changeMode=(next:TreeMode)=>{
  const run=()=>{try{model.setMode(next);setMode(next);setNotice(next==='read-fail-next'||next==='save-fail-next'?'已设置一次失败，下一次对应读取或保存操作时生效。':'模拟条件：'+modeLabels[next]);if(next==='tree-error'){setView('list');setTreeTick(value=>value+1)}else {setTree({phase:'ready',value:model.nodes()});if(view==='list')refresh()}}catch(error){setNotice(issue(error).message)}}
  if(next==='tree-error')guard(run);else run()
 }
 const reset=()=>guard(()=>{objectSession.current++;querySession.current++;setTree({phase:'loading'});setModel(new TreeResourceModel());setMode('normal');setExpanded(new Set(['root','data']));setBase(null);setDraft(null);setNotice('已重置本地模拟数据。');commitNode('root');setTreeTick(value=>value+1)},'重置“'+(node?.label??selected)+'”的本地模拟数据并返回全部资源')
 const missingNode=tree.phase==='ready'&&!node
 const readOnly=mode==='readonly'
 const liveLocation=tree.phase!=='ready'?'分类树读取':missingNode?'分类已失效':mode==='denied'?'权限检查':view==='reading'?'资源读取':view==='edit'?'编辑资源':view==='detail'?'资源详情':node?.label??'分类资源'
 const livePhase=tree.phase==='loading'?'加载中':tree.phase==='error'?'读取失败':missingNode?'分类已不存在':mode==='denied'?'无查看权限':confirm?'等待放弃修改确认':pending?'提交中':readError?readError.message:error?error.code==='invalid'?'校验未通过':error.code==='save-error'?'提交失败':error.message:view==='reading'?'加载中':readOnly?'只读':view==='edit'?dirty?'有未保存修改':'未修改':view==='list'?result.phase==='loading'?'节点内容加载中':result.phase==='error'?result.error.message:result.value.total?'待操作':keyword?'无匹配结果':'空数据':'待操作'
 useEffect(()=>{onSnapshot?.({location:liveLocation,phase:livePhase})},[onSnapshot,liveLocation,livePhase])
 const blockedSave=readOnly||['record-missing','node-missing','conflict'].includes(error?.code??'')
 return <section ref={root} className="resource-workflow tree-workflow" data-unsaved={dirty||undefined} data-panel-open={panelOpen||undefined} aria-label="树形主从资源管理">
  <header><h2>分类资源管理</h2><p>本地示例数据</p></header>
  {settingsTarget?createPortal(<><p className="tree-demo-note">分类选择与展开独立；切换分类清节点内查询并回第一页。刷新重置，无后端保存。一次失败会在对应操作时消费，两个失效情形须分别重置后测试。</p><AppSelect aria-label="树形任务模拟条件" value={mode} disabled={pending} onChange={event=>changeMode(event.target.value as TreeMode)}>{(Object.keys(modeLabels) as TreeMode[]).map(value=><option key={value} value={value}>{modeLabels[value]}</option>)}</AppSelect><DSButton variant="secondary" disabled={pending} onClick={reset}>重置模拟数据</DSButton>{view==='edit'&&base&&<DSButton variant="secondary" disabled={pending} onClick={()=>{model.simulateConflict(base.id);setNotice('已模拟当前对象名称被其他操作修改；草稿保持，保存时核对基准。')}}>模拟当前对象变化</DSButton>}</>,settingsTarget):settingsTarget===undefined?<details className="tree-demo-settings"><summary>模拟条件与重置</summary><p className="tree-demo-note">分类选择与展开独立；切换分类清节点内查询并回第一页。刷新重置，无后端保存。一次失败会在对应操作时消费，两个失效情形须分别重置后测试。</p><AppSelect aria-label="树形任务模拟条件" value={mode} disabled={pending} onChange={event=>changeMode(event.target.value as TreeMode)}>{(Object.keys(modeLabels) as TreeMode[]).map(value=><option key={value} value={value}>{modeLabels[value]}</option>)}</AppSelect><DSButton variant="secondary" disabled={pending} onClick={reset}>重置模拟数据</DSButton>{view==='edit'&&base&&<DSButton variant="secondary" disabled={pending} onClick={()=>{model.simulateConflict(base.id);setNotice('已模拟当前对象名称被其他操作修改；草稿保持，保存时核对基准。')}}>模拟当前对象变化</DSButton>}</details>:null}
  <button ref={panelToggle} type="button" className="tree-panel-toggle" aria-expanded={panelOpen} aria-controls="tree-category-panel" onClick={()=>setPanelOpen(value=>!value)}>{panelOpen?'收起分类':'选择资源分类'}</button>
  {tree.phase==='loading'?<DSLoading label="正在读取资源分类"/>:tree.phase==='error'?<DSAlert tone="error" title="分类树读取失败"><p>{tree.error.message}</p><DSButton onClick={()=>{model.setMode('normal');setMode('normal');setTreeTick(value=>value+1)}}>重试分类树</DSButton></DSAlert>:<div className="tree-master-grid">
   <aside id="tree-category-panel" className="tree-category-panel" aria-label="资源分类"><h3>资源分类</h3><DSTree label="资源分类树" items={nodes} selectionMode="single" disallowEmptySelection selectedKeys={new Set(node?[selected]:[])} expandedKeys={expanded} onExpandedChange={keys=>setExpanded(new Set([...keys].map(String)))} onSelectionChange={keys=>{if(keys!=='all'){const id=keys.values().next().value;if(id!==undefined)selectNode(String(id))}}}/><button type="button" className="tree-panel-close" onClick={()=>{setPanelOpen(false);panelToggle.current?.focus()}}>收起分类面板</button></aside>
   <section className="tree-resource-main" aria-label="当前分类内容">
    <h3 data-resource-list-heading tabIndex={-1}>{node?.label??'分类已不存在'}{view==='list'&&node&&mode!=='denied'&&result.phase==='ready'&&result.value.nodeId===selected&&result.value.keyword===keyword&&<span className="tree-result-count"> · 共 {result.value.total} 条</span>}</h3>
    {missingNode?<DSEmpty title="分类已不存在" description="原节点不会被解释为全部资源；请明确选择可用分类。" action={<DSButton onClick={()=>selectNode('data')}>选择资料分类</DSButton>}/>:mode==='denied'?<DSEmpty title="当前模拟条件无查看权限" description="没有展示资源内容。请在模拟条件中显式恢复正常。"/>:view==='list'?<>
     <DSForm label="节点内查询" onSubmit={()=>{setKeyword(input.trim());currentPage.current=1;refresh()}}><div className="tree-query"><DSInput label="节点内搜索" placeholder="输入资源名称" value={input} onChange={setInput}/><div className="tree-query__actions"><DSButton type="submit" variant="primary">查询</DSButton><DSButton variant="secondary" onClick={()=>{setInput('');setKeyword('');currentPage.current=1;refresh()}}>清除查询</DSButton></div></div></DSForm>
     {result.phase==='loading'?<DSLoading label={'正在读取'+node?.label}/>:result.phase==='error'?<DSAlert tone="error" title={result.error.code==='permission'?'无查看权限':result.error.code==='node-missing'?'分类已不存在':'节点内容读取失败'}><p>{result.error.message}</p><DSButton onClick={refresh}>重试节点内容</DSButton></DSAlert>:<><p role="status" className={pageNotice?'tree-page-notice':'tree-result-status'}>{pageNotice || `${node?.label} · 共 ${result.value.total} 条 · 第 ${result.value.page} 页`}</p><div className="tree-resource-table" data-has-results={result.value.total>0||undefined} style={{'--tree-resource-page-size':pageSize} as CSSProperties}><DSTable rowKey={row=>row.id} data={result.value.records} columns={[{key:'name',title:'资源名称',width:160},{key:'type',title:'类型',width:88},{key:'owner',title:'负责人',width:100},{key:'actions',title:'操作',width:120,render:row=><div className="ds-table-actions"><DSButton size="sm" variant="tertiary" data-resource-id={row.id} onClick={event=>open(row,'detail',event.currentTarget)}>查看</DSButton><DSButton size="sm" variant="tertiary" data-resource-edit-id={row.id} disabled={readOnly} onClick={event=>open(row,'edit',event.currentTarget)}>编辑</DSButton></div>}]} emptyState={<DSEmpty title={keyword?'没有匹配资源':'该分类尚无资源'} action={keyword?<DSButton onClick={()=>{setInput('');setKeyword('');currentPage.current=1;refresh()}}>清除节点内条件</DSButton>:undefined}/>} footer={result.value.total?<DSPagination total={result.value.total} page={result.value.page} pageSize={pageSize} pageSizeOptions={[pageSize]} onPageChange={changePage}/>:undefined}/></div></>}
    </>:view==='reading'?readError?<DSAlert tone="error" title="资源读取未完成"><p>{readError.message}</p>{readError.code==='read-error'&&source.current&&<DSButton onClick={()=>void read(source.current!.id,targetView)}>重试资源读取</DSButton>}<DSButton onClick={returnToList}>返回节点列表</DSButton></DSAlert>:<DSLoading label="正在读取资源对象"/>:view==='detail'&&base?<><header className="scene-object-header"><div><DSButton variant="tertiary" size="sm" icon={<DSIcon name="arrow-left" size="sm" decorative/>} onClick={returnToList}>返回节点列表</DSButton><h4>{base.name}</h4></div><DSButton variant="primary" disabled={readOnly} onClick={()=>{setDraft({...base});setError(null);setView('edit')}}>编辑当前资源</DSButton></header><p>{base.id} · 分类 {flat.find(item=>item.id===base.categoryId)?.label??base.categoryId}</p><dl><dt>类型</dt><dd>{base.type}</dd><dt>负责人</dt><dd>{base.owner||'未填写'}</dd><dt>说明</dt><dd>{base.description||'未填写'}</dd></dl></>:view==='edit'&&draft?<div className="example-resource-editor tree-resource-editor" onInvalidCapture={()=>setError(new TreeTaskError('invalid','请检查必填字段。'))}><DSForm label="树形任务编辑资源" disabled={pending} error={error?.message} onSubmit={()=>void save()}><h4>编辑 {base?.id}</h4><section className="example-form-section"><div className="example-form-fields"><DSInput label="资源名称" required maxLength={60} readOnly={readOnly} value={draft.name} onChange={name=>{setDraft(row=>row?{...row,name}:row);setError(null)}}/><DSSelect label="资源类型" readOnly={readOnly} value={draft.type} onChange={type=>setDraft(row=>row?{...row,type}:row)} options={resourceTypes.map(value=>({value,label:value}))}/><DSInput label="负责人" maxLength={30} readOnly={readOnly} value={draft.owner} onChange={owner=>setDraft(row=>row?{...row,owner}:row)}/><DSTextArea label="说明" description="最多120字。" readOnly={readOnly} value={draft.description} onChange={description=>setDraft(row=>row?{...row,description}:row)}/></div></section><p>分类、稳定ID和创建时间只读。</p>{error?.code==='conflict'&&base&&<DSButton disabled={pending} onClick={()=>void read(base.id,'edit',true)}>重新读取基准并保留草稿</DSButton>}<div className="example-actions example-form-actions"><DSButton variant="secondary" disabled={pending} onClick={()=>guard(returnToList)}>取消编辑</DSButton><DSButton type="submit" variant="primary" disabled={blockedSave} loading={pending}>保存资源</DSButton></div></DSForm></div>:null}
   </section>
  </div>}
  <p role="status" className="tree-task-notice">{notice}</p>
  <DSDialog open={Boolean(confirm)} onOpenChange={open=>{if(!open)setConfirm(null)}} title="放弃未保存的修改？" footer={<><DSButton variant="secondary" onClick={()=>setConfirm(null)}>继续编辑</DSButton><DSButton semantic="danger" onClick={()=>{const run=confirm?.run;setConfirm(null);run?.()}}>放弃修改并继续</DSButton></>}>即将{confirm?.description}。本次资源草稿尚未保存；继续操作会放弃草稿。取消会保持分类、输入和当前位置。</DSDialog>
 </section>
}

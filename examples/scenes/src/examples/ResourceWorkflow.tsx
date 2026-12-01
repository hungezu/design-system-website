import type {ReactNode} from 'react'
import {createPortal} from 'react-dom'
import { TableSelectionBar } from '../components/TableSelectionBar'
import { useUnsavedChanges } from './useUnsavedChanges'
import { captureResourceScroll, restoreResourceTaskFocus, type ResourceFocusOrigin } from './resource-focus'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { DSAlert, DSBadge, DSButton, DSCheckbox, DSDialog, DSDrawer, DSEmpty, DSForm, DSIcon, DSInput, DSLoading, DSPagination, DSSelect, DSTable, DSTextArea, DSToast } from "@design-workspace/scene-generation-sample"
import './examples.css'
import { ExperienceSettings } from './ExperienceSettings'

export type WorkflowScenario = 'ready'|'empty'|'no-results'|'loading'|'error'|'readonly'|'permission'|'long'|'invalid'|'filter-invalid'|'table-loading'|'timeout'|'page-error'
export interface ResourceRecord { id:string; name:string; type:string; owner:string; description:string }
const initialRows:ResourceRecord[]=[
 {id:'policy',name:'政策数据库',type:'数据资源',owner:'内容运营',description:'政策与研究资料的统一管理入口。'},
 {id:'expert',name:'专家信息库',type:'业务应用',owner:'研究中心',description:'专家基础信息与协作记录。'},
 {id:'topic',name:'专题配置',type:'配置项',owner:'内容运营',description:'专题内容与展示规则配置。'},
 {id:'archive',name:'历史映射',type:'配置项',owner:'系统管理员',description:'此示例保留依赖，批量归档时展示部分失败。'},
]
function scenarioRows(scenario:WorkflowScenario):ResourceRecord[]{return scenario==='empty'?[]:initialRows.map(row=>scenario==='long'?{...row,name:`${row.name}——跨部门资源协作、权限审批与历史版本归档的完整说明`,description:row.description.repeat(12)}:{...row})}
const emptyRecord:ResourceRecord={id:'',name:'',type:'数据资源',owner:'内容运营',description:''}
export interface WorkflowSnapshot { location:string; phase:string }
export interface ResourceWorkflowProps { demoLabelPrefix?:string; renderSteps?:(current:number)=>ReactNode; settingsTarget?:HTMLElement|null; structure?:string; demo?:boolean; readOnly?:boolean; initialView?:'list'|'detail'|'edit'; scenario?:WorkflowScenario; bulk?:boolean; drawerEdit?:boolean; advanced?:boolean; grouped?:boolean; showRelated?:boolean;createNew?:boolean;initialSubmitFailure?:boolean;initialSelection?:'all';onSnapshot?:(snapshot:WorkflowSnapshot)=>void }
/** Standalone, local-only reference flow. No router, project store or persistence dependency. */
export function ResourceWorkflow({demoLabelPrefix,renderSteps,settingsTarget,structure,demo=false,readOnly:hostReadOnly=false,initialView='list',scenario='ready',bulk=false,drawerEdit=false,advanced=false,grouped=false,showRelated=false,createNew=false,initialSubmitFailure=false,initialSelection,onSnapshot}:ResourceWorkflowProps){
 const editorId=useId()
 const [rows,setRows]=useState(()=>scenarioRows(scenario))
 const [view,setView]=useState(initialView)
 const [state,setState]=useState(scenario)
 const [query,setQuery]=useState(scenario==='no-results'?'不存在的资源':'')
 const [type,setType]=useState('all')
 const [page,setPage]=useState(1)
 const [pageSize,setPageSize]=useState(3)
 const [selected,setSelected]=useState<string[]>(()=>initialSelection==='all'?initialRows.map(row=>row.id):[])
 const [activeId,setActiveId]=useState(createNew?'':initialRows[0].id)
 const [draft,setDraft]=useState<ResourceRecord>(()=>createNew?{...emptyRecord}:scenario==='invalid'?{...initialRows[0],name:''}:scenarioRows(scenario)[0]??{...emptyRecord})
 const [editing,setEditing]=useState(drawerEdit&&scenario==='loading')
 const [advancedOpen,setAdvancedOpen]=useState(false)
 const [pendingType,setPendingType]=useState('all')
 const [discard,setDiscard]=useState(false)
 const [deleting,setDeleting]=useState(false)
 const [lastDeleted,setLastDeleted]=useState<{row:ResourceRecord;index:number}|null>(null)
 const [error,setError]=useState(scenario==='invalid'?'请输入资源名称。':'')
 const [feedback,setFeedback]=useState('')
 const [toast,setToast]=useState(false)
 const [failNext,setFailNext]=useState(demo && initialSubmitFailure)
 const [demoReadOnly,setDemoReadOnly]=useState(false)
 const [pending,setPending]=useState(false)
 const [submitFailed,setSubmitFailed]=useState(false)
 const [saveCompleted,setSaveCompleted]=useState(false)
 const [archiveRequest,setArchiveRequest]=useState<{items:Pick<ResourceRecord,'id'|'name'>[];retry:boolean}|null>(null)
 const [bulkConfirm,setBulkConfirm]=useState(false)
 const [archiveFailures,setArchiveFailures]=useState<{id:string;name:string;retryable:boolean}[]>([])
 const [failArchiveOnce,setFailArchiveOnce]=useState(false)
 const [bulkPending,setBulkPending]=useState(false)
 const [pendingFocus,setPendingFocus]=useState<ResourceFocusOrigin|null>(null)
 const root=useRef<HTMLElement>(null)
 const editorRoot=useRef<HTMLDivElement>(null)
 const bulkTrigger=useRef<HTMLElement|null>(null)
 const editOrigin=useRef<ResourceFocusOrigin|null>(!drawerEdit&&initialView==='edit'&&createNew?{id:'',index:0,trigger:null,dialog:null,action:'heading'}:null)
 const editCancelOrigin=useRef<{view:'list'|'detail';focus:ResourceFocusOrigin}|null>(null)
 const lastSelectedId=useRef<string|null>(null)
 const saving=useRef(false)
 const mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
 useEffect(()=>{
  if(!pendingFocus||bulkConfirm||bulkPending||(view!=='list'&&!(['heading','detail-edit'].includes(pendingFocus.action??'')&&view==='detail'))||!root.current)return
  return restoreResourceTaskFocus(root.current,pendingFocus,()=>setPendingFocus(current=>current===pendingFocus?null:current))
 },[pendingFocus,bulkConfirm,bulkPending,view])
 const restricted=hostReadOnly||scenario==='readonly'||scenario==='permission'||state==='readonly'
 const readOnly=restricted||(demo&&demoReadOnly)
 useLayoutEffect(()=>{
  if(!editing||state==='loading')return
  const content=editorRoot.current,body=content?.closest<HTMLElement>('.owned-dialog__body')
  if(!body||!content)return
  const measure=()=>{
   const width=Math.max(0,body.offsetWidth-body.clientWidth),value=`${width}px`
   if(body.style.getPropertyValue('--resource-drawer-scrollbar')!==value)body.style.setProperty('--resource-drawer-scrollbar',value)
  }
  measure()
  const observer=new ResizeObserver(measure);observer.observe(body);observer.observe(content)
  return()=>{observer.disconnect();body.style.removeProperty('--resource-drawer-scrollbar')}
 },[editing,state])
 useEffect(()=>{
  if(!editing||!error)return
  const content=editorRoot.current,invalid=content?.querySelector<HTMLElement>('input[aria-invalid="true"],textarea[aria-invalid="true"]')
  if(invalid){invalid.focus();return}
  content?.querySelector<HTMLElement>('[role="alert"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'})
 },[editing,error])
 const tableBusy=state==='table-loading'||bulkPending
 const selectionEnabled=bulk&&!readOnly
 const active=rows.find(row=>row.id===activeId)
 const keyword=query.trim()
 const filtered=rows.filter(row=>row.name.includes(keyword)&&(type==='all'||row.type===type))
 const appliedFilterCount=(keyword?1:0)+(type!=='all'?1:0)
 const currentPage=Math.min(page,Math.max(1,Math.ceil(filtered.length/pageSize)))
 const pageRows=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize)
 const selectedOnOtherPages=selected.filter(id=>!pageRows.some(row=>row.id===id)).length
 const changeSelection=(ids:string[])=>{
  const added=ids.filter(id=>!selected.includes(id))
  if(added.length)lastSelectedId.current=added[added.length-1]
  else if(!ids.includes(lastSelectedId.current??''))lastSelectedId.current=null
  setSelected(ids)
 }
 const showFeedback=(message:string)=>{setFeedback(message);setToast(true)}
 const startEdit=(row:ResourceRecord,trigger:HTMLElement|null=null)=>{setSubmitFailed(false);setSaveCompleted(false);if(!drawerEdit){editCancelOrigin.current={view:view==='detail'?'detail':'list',focus:{id:row.id,index:0,trigger,dialog:null,action:view==='detail'?'detail-edit':'edit',restoreScroll:root.current&&trigger?captureResourceScroll(root.current,trigger):undefined}};setPendingFocus(null);if(view==='list'||!editOrigin.current)editOrigin.current={id:row.id,index:Math.max(0,pageRows.findIndex(item=>item.id===row.id)),trigger,dialog:null,action:view==='list'?(row.id?'edit':'create'):'heading'}}setActiveId(row.id);setDraft({...row});setError('');if(drawerEdit)setEditing(true);else setView('edit')}
 const openDetail=(row:ResourceRecord,trigger:HTMLElement)=>{
  editOrigin.current={id:row.id,index:pageRows.findIndex(item=>item.id===row.id),trigger,dialog:null,restoreScroll:root.current?captureResourceScroll(root.current,trigger):undefined}
  setActiveId(row.id);setView('detail')
 }
 const dirty=JSON.stringify(draft)!==JSON.stringify(active??emptyRecord)
 // Read-only projection of the same branches rendered below; never controls the flow.
 const liveLocation=state==='permission'?'权限检查':state==='page-error'?'页面读取':state==='filter-invalid'?'资源筛选':['error','timeout'].includes(state)||state==='loading'&&!drawerEdit?'资源读取':editing?'编辑资源（侧栏）':view==='edit'?'编辑资源':view==='detail'?'资源详情':'资源列表'
 const livePhase=state==='page-error'?'页面加载失败':state==='filter-invalid'?'筛选条件失效':state==='permission'?'无查看权限':state==='loading'?'加载中':state==='error'?'读取失败':state==='timeout'?'读取超时':bulkPending?'批量处理中':bulkConfirm?'等待归档确认':deleting?'等待删除确认':discard?'等待放弃修改确认':(view==='edit'||editing)?pending?'提交中':error?submitFailed?'提交失败':'校验未通过':readOnly?'只读':dirty?'有未保存修改':'未修改':state==='table-loading'?'列表局部加载中':readOnly?'只读':view==='list'&&!filtered.length?rows.length?'无匹配结果':'空数据':view==='detail'&&!active?'对象不存在':saveCompleted?'本地保存已完成':'待操作'
 useEffect(()=>{onSnapshot?.({location:liveLocation,phase:livePhase})},[onSnapshot,liveLocation,livePhase])
 useUnsavedChanges((view==='edit'||editing)&&dirty)
 const back=()=>{editCancelOrigin.current=null;setSubmitFailed(false);setSaveCompleted(false);if(editOrigin.current){setPendingFocus({...editOrigin.current,dialog:document.activeElement?.closest<HTMLElement>('[role="dialog"]')??null});editOrigin.current=null}setEditing(false);setView('list');setError('')}
 const cancelEdit=()=>{const origin=editCancelOrigin.current;if(origin?.view!=='detail'){if(origin&&editOrigin.current)editOrigin.current={...editOrigin.current,restoreScroll:origin.focus.restoreScroll};back();return}setSubmitFailed(false);setSaveCompleted(false);setEditing(false);setView('detail');setError('');setPendingFocus({...origin.focus,dialog:document.activeElement?.closest<HTMLElement>('[role="dialog"]')??null});editCancelOrigin.current=null}
 const cancel=()=>dirty?setDiscard(true):cancelEdit()
 const save=async()=>{
  if(readOnly||saving.current)return
  setSubmitFailed(false)
  if(!draft.name.trim()){if(structure==='steps')setFormStep(0);setError('请输入资源名称。');return}
  if(rows.some(row=>row.id!==draft.id&&row.name===draft.name.trim())){if(structure==='steps')setFormStep(0);setError('资源名称已存在。');return}
  saving.current=true;setPending(true);setError('')
  await new Promise(resolve=>setTimeout(resolve,250))
  if(!mounted.current)return
  saving.current=false;setPending(false)
  if(demo&&failNext){setFailNext(false);setSubmitFailed(true);setError('本次提交失败，输入已保留。请重试。');return}
  setSaveCompleted(true)
  const saved={...draft,id:draft.id||crypto.randomUUID(),name:draft.name.trim()}
  setRows(items=>items.some(row=>row.id===saved.id)?items.map(row=>row.id===saved.id?saved:row):[saved,...items])
  if(!drawerEdit&&editOrigin.current&&(initialView!=='edit'||editOrigin.current.action==='heading'))setPendingFocus(editOrigin.current);editOrigin.current=null;setActiveId(saved.id);setDraft(saved);setEditing(false);setView(initialView==='edit'?'detail':'list');const visible=saved.name.includes(keyword)&&(type==='all'||saved.type===type);if(!draft.id&&visible)setPage(1);if(!visible)setSelected(ids=>ids.filter(id=>id!==saved.id));showFeedback(visible?'资源已保存。':'资源已保存，当前筛选条件下不可见；清除筛选后可查看。')
 }
 const prepareArchive=(ids:string[],trigger:HTMLElement,retry=false)=>{
  const items=rows.filter(row=>ids.includes(row.id)).map(({id,name})=>({id,name}))
  if(!items.length)return
  bulkTrigger.current=trigger
  setPendingFocus(null)
  setArchiveRequest({items,retry})
  setBulkConfirm(true)
 }
 const archive=async()=>{
  if(readOnly||saving.current||!bulkConfirm||!archiveRequest)return
  const {items,retry}=archiveRequest
  const ids=items.map(item=>item.id)
  const submitted=rows.filter(row=>ids.includes(row.id))
  if(!submitted.length)return
  const anchor=pageRows.find(row=>row.id===lastSelectedId.current&&ids.includes(row.id))
   ??pageRows.filter(row=>ids.includes(row.id)).at(-1)??pageRows[0]
  const origin:ResourceFocusOrigin={id:anchor?.id??'',index:Math.max(0,pageRows.findIndex(row=>row.id===anchor?.id)),trigger:bulkTrigger.current,dialog:document.activeElement?.closest<HTMLElement>('[role="dialog"]')??null}
  saving.current=true;setBulkPending(true)
  await new Promise(resolve=>setTimeout(resolve,250))
  if(!mounted.current)return
  const transientId=demo&&failArchiveOnce?submitted.find(row=>row.id!=='archive')?.id:undefined
  if(transientId)setFailArchiveOnce(false)
  const failures=submitted.filter(row=>row.id==='archive'||row.id===transientId)
    .map(row=>({id:row.id,name:row.name,retryable:row.id!=='archive'}))
  const failed=failures.map(item=>item.id)
  const remaining=rows.filter(row=>!ids.includes(row.id)||failed.includes(row.id))
  const remainingVisible=remaining.filter(row=>row.name.includes(keyword)&&(type==='all'||row.type===type))
  setRows(remaining)
  setPage(Math.min(currentPage,Math.max(1,Math.ceil(remainingVisible.length/pageSize))))
  setArchiveFailures(current=>retry?[...current.filter(item=>!ids.includes(item.id)),...failures]:failures)
  setSelected(current=>retry?[...current.filter(id=>!ids.includes(id)),...failed]:failed)
  setBulkPending(false);saving.current=false;setBulkConfirm(false)
  setPendingFocus(origin)
  showFeedback(failed.length?`已归档 ${submitted.length-failed.length} 项，${failed.length} 项未归档。`:`已归档 ${submitted.length} 项。`)
 }
 const retryIds=archiveFailures.filter(item=>item.retryable&&rows.some(row=>row.id===item.id)).map(item=>item.id)

 const [formStep,setFormStep]=useState(0)
 const stepped=structure==='steps'&&!editing
 const filters=<div className="example-filters">
  <DSInput label="搜索资源" disabled={tableBusy} value={query} onChange={value=>{setQuery(value);setPage(1);setSelected([])}} placeholder="按名称筛选" clearable/>
  <DSSelect label="筛选类型" disabled={tableBusy} value={type} onChange={value=>{setType(value);setPage(1);setSelected([])}} options={['all','数据资源','业务应用','配置项'].map(value=>({value,label:value==='all'?'全部类型':value}))}/>
  <div className="example-filter-actions"><DSButton variant="secondary" disabled={tableBusy} onClick={()=>{setQuery('');setType('all');setPage(1);setSelected([])}}>清除筛选</DSButton>{advanced&&<DSButton variant="secondary" disabled={tableBusy} onClick={()=>{setPendingType(type);setAdvancedOpen(true)}}>高级筛选{appliedFilterCount?`（${appliedFilterCount}）`:null}</DSButton>}</div>
  {appliedFilterCount>0&&<span className="example-filter-count">已应用 {appliedFilterCount} 项筛选</span>}
 </div>
 const editorActions=(inDrawer=false)=><div className={inDrawer?'example-resource-drawer-actions':'example-actions example-form-actions'}><DSButton variant="secondary" disabled={pending} onClick={cancel}>取消编辑</DSButton><DSButton type={inDrawer?'button':'submit'} variant="primary" loading={pending} disabled={readOnly} onClick={inDrawer?event=>{
  if(pending||readOnly||saving.current)return
  // Stay inside this Drawer instance and use the same native form submission
  // as Enter. Never bypass constraint validation by calling save directly.
  const dialog=event.currentTarget.closest('[role="dialog"]')
  const forms=dialog?.querySelector(`[data-resource-editor="${editorId}"]`)?.querySelectorAll('form')
  if(forms?.length===1)forms[0].requestSubmit()
 }:undefined}>保存资源</DSButton></div>
 const editor=<div ref={editorRoot} data-resource-editor={editorId} onInvalidCapture={event=>{if(stepped){event.preventDefault();setFormStep(0);const target=event.target as HTMLElement;requestAnimationFrame(()=>target.focus())};setSubmitFailed(false);setError('请检查必填字段。')}} onFocusCapture={event=>{if(editing)(event.target.closest<HTMLElement>('.owned-textfield,.owned-select,label')??event.target).scrollIntoView?.({block:'nearest',inline:'nearest'})}} className={`example-resource-editor${grouped?' example-resource-editor--grouped':''}`}>{stepped&&renderSteps?.(formStep)}<DSForm label="编辑资源表单" onSubmit={()=>void save()} disabled={pending} error={error}>
  <section className="example-form-section" aria-label="基本信息" hidden={stepped&&formStep!==0}>{(grouped||structure==='grouped'||structure==='steps')&&<h3>基本信息</h3>}<div className="example-form-fields">
  <DSInput label="资源名称" value={draft.name} onChange={name=>{setDraft(item=>({...item,name}));setError('')}} required readOnly={readOnly} invalid={error==='请输入资源名称。'||error==='资源名称已存在。'} errorMessage={error==='请输入资源名称。'||error==='资源名称已存在。'?error:undefined}/>
  <DSSelect label="资源类型" value={draft.type} onChange={type=>setDraft(item=>({...item,type}))} readOnly={readOnly} options={['数据资源','业务应用','配置项'].map(value=>({value,label:value}))}/>
  </div></section><section className="example-form-section" aria-label="补充信息" hidden={stepped&&formStep!==1}>{(grouped||structure==='grouped'||structure==='steps')&&<h3>补充信息</h3>}<div className="example-form-fields">
  <DSInput label="负责人" value={draft.owner} onChange={owner=>setDraft(item=>({...item,owner}))} readOnly={readOnly}/>
  <DSTextArea className="example-form-description" label="说明" value={draft.description} onChange={description=>setDraft(item=>({...item,description}))} readOnly={readOnly}/>
  </div></section>
  
  {editing&&<button type="submit" hidden tabIndex={-1} aria-hidden="true"/>}
  {!editing&&(stepped?<div className="example-actions example-form-actions"><DSButton type="button" variant="secondary" disabled={pending} onClick={cancel}>取消编辑</DSButton>{formStep===1&&<DSButton type="button" variant="secondary" disabled={pending} onClick={()=>setFormStep(0)}>上一步</DSButton>}{formStep===0?<DSButton type="button" variant="primary" onClick={event=>{event.preventDefault();setFormStep(1)}}>下一步</DSButton>:<DSButton type="submit" variant="primary" loading={pending} disabled={readOnly}>保存资源</DSButton>}</div>:editorActions())}
 </DSForm></div>
 const detailDemoControls=view==='detail'&&active?<div className="example-detail-demo" role="group" aria-label="演示对象"><p>资源标识：<code>{active.id}</code></p>{(showRelated||structure==='split')&&<><p>切换示例资源</p><div className="example-related-actions">{rows.filter(row=>row.id!==activeId).map(row=><DSButton key={row.id} variant="tertiary" onClick={()=>setActiveId(row.id)}>{row.name}</DSButton>)}</div></>}</div>:null
 const taskAvailable=!['page-error','filter-invalid','permission','loading','error','timeout'].includes(state)
 return <section data-experience-scope ref={root} className="resource-workflow" data-view={view} data-structure={structure} data-unsaved={(view==='edit'||editing)&&dirty||undefined} aria-label="资源业务流程">
  {state!=='page-error'&&<header>
   {taskAvailable&&view==='detail'&&active&&<div className="scene-header-return"><DSButton variant="tertiary" size="sm" icon={<DSIcon name="arrow-left" size="sm" decorative/>} onClick={()=>{if(!editOrigin.current)editOrigin.current={id:active.id,index:0,trigger:null,dialog:null,action:'heading'};back()}}>返回列表</DSButton></div>}
   <div className={view==='detail'?'example-resource-identity':undefined}><h2 tabIndex={-1} data-resource-list-heading>{view==='list'?'资源列表':view==='edit'?(draft.id?'编辑资源':'新增资源'):active?.name??'资源详情'}</h2>{demo&&<p className="ds-visually-hidden">本地示例，操作不会修改项目或发布版本。</p>}</div>
   <div className="example-task-actions">{readOnly&&<DSBadge>只读</DSBadge>}{taskAvailable&&view==='list'&&<DSButton variant="primary" data-resource-create disabled={readOnly||tableBusy} onClick={event=>startEdit(emptyRecord,event.currentTarget)}>新增资源</DSButton>}{taskAvailable&&view==='detail'&&active&&<><DSButton variant="primary" disabled={readOnly} data-resource-detail-edit-id={active.id} onClick={event=>startEdit(active,event.currentTarget)}>编辑当前资源</DSButton><DSButton variant="tertiary" semantic="danger" disabled={readOnly} onClick={()=>setDeleting(true)}>删除当前资源</DSButton></>}</div>
  </header>}
  {state==='page-error'?<DSAlert tone="error" title="页面加载失败"><p>当前页面无法读取，尚未显示资源数据。</p><DSButton onClick={()=>setState('ready')}>重新加载页面演示</DSButton></DSAlert>:state==='filter-invalid'?<>{filters}<DSAlert tone="warning" title="已保存的筛选条件失效"><p>之前的资源类型已不可用，请清除条件或重新配置。</p><DSButton onClick={()=>{setType('all');setState('ready')}}>清除失效条件</DSButton></DSAlert></>:state==='permission'?<DSEmpty title="当前示例无查看权限" description="没有展示受限资源内容。" action={<DSButton onClick={()=>{setState('readonly');setView('list')}}>返回可访问列表</DSButton>}/>:state==='loading'&&!drawerEdit?<><DSLoading label="正在加载资源"/><DSButton onClick={()=>setState('ready')}>完成加载演示</DSButton></>:state==='error'||state==='timeout'?<>{filters}<DSAlert tone="error" title={state==='timeout'?'资源加载超时':'资源读取失败'}><p>筛选条件已保留，请重试。</p><DSButton onClick={()=>setState('ready')}>重试加载</DSButton></DSAlert></>:view==='list'?<>
   {filters}<div className="example-list-results">
   {selectionEnabled&&<TableSelectionBar count={selected.length} otherPageCount={selectedOnOtherPages} disabled={tableBusy} onClear={()=>changeSelection([])}>
    <DSButton size="sm" variant="tertiary" disabled={tableBusy} onClick={event=>prepareArchive(selected,event.currentTarget)}>归档所选资源</DSButton>
    {filtered.length>pageRows.length&&selected.length<filtered.length&&<DSButton size="sm" variant="tertiary" disabled={tableBusy} title="选择当前筛选结果的全部记录" onClick={()=>changeSelection(filtered.map(row=>row.id))}>选择全部 {filtered.length} 项</DSButton>}
   </TableSelectionBar>}
   {selectionEnabled&&archiveFailures.length>0&&<DSAlert tone="warning" title="未归档资源">
    <ul>{archiveFailures.map(item=><li key={item.id}>{item.name}{item.retryable?'暂时无法归档，可以重试。':'存在依赖，解除依赖后可重试。'}</li>)}</ul>
    {retryIds.length>0&&<DSButton size="sm" disabled={tableBusy} onClick={event=>prepareArchive(retryIds,event.currentTarget,true)}>仅重试 {retryIds.length} 项</DSButton>}
   </DSAlert>}
   <div className="example-table"><DSTable loading={state==='table-loading'} isRowSelectable={()=>!tableBusy} columns={[{key:'name',title:'资源名称',width:210},{key:'type',title:'类型',width:110},{key:'owner',title:'负责人',width:120},{key:'actions',title:'操作',width:140,render:row=><div className="ds-table-actions"><DSButton size="sm" variant="tertiary" aria-label="查看资源" data-resource-id={row.id} disabled={tableBusy} onClick={event=>{event.stopPropagation();openDetail(row,event.currentTarget)}}>查看</DSButton><DSButton size="sm" variant="tertiary" aria-label="编辑资源" data-resource-edit-id={row.id} disabled={readOnly||tableBusy} onClick={event=>{event.stopPropagation();startEdit(row,event.currentTarget)}}>编辑</DSButton></div>}]} footer={filtered.length>0?<DSPagination disabled={tableBusy} total={filtered.length} page={currentPage} pageSize={pageSize} pageSizeOptions={[3,10,20,50]} onPageChange={setPage} onPageSizeChange={size=>{setPageSize(size);setPage(1)}}/>:undefined} data={pageRows} rowKey={row=>row.id} selectable={selectionEnabled} selectedRowKeys={selectionEnabled?selected:[]} onSelectionChange={selectionEnabled?changeSelection:undefined} emptyState={<DSEmpty title={rows.length?'没有匹配资源':'尚未添加资源'} description={rows.length?'清除条件后重试。':'使用新增资源开始。'}/>}/></div>
   {state==='table-loading'&&<DSButton onClick={()=>setState('ready')}>完成局部加载演示</DSButton>}
  </div></>:view==='edit'?editor:active?<><div className="example-detail-body"><section className="example-detail-summary"><h3>说明</h3><div className="example-detail-long-value">{active.description||'暂无说明'}</div></section><section className="example-detail-information" aria-label="资源信息"><h3>资源信息</h3><dl className="example-details"><div><dt>类型</dt><dd>{active.type}</dd></div><div><dt>负责人</dt><dd>{active.owner}</dd></div></dl></section></div></>:<DSEmpty title="资源已不存在" action={<DSButton onClick={back}>返回列表</DSButton>}/>}
  {demo&&(settingsTarget?createPortal(<>{detailDemoControls}<DSCheckbox label={demoLabelPrefix?`${demoLabelPrefix}只读`:'演示只读'} checked={restricted||demoReadOnly} disabled={restricted||pending||bulkPending} onChange={setDemoReadOnly}/>{restricted&&<p>当前业务权限或起始方案为只读，体验设置不能解除限制。</p>}<DSCheckbox label={demoLabelPrefix?`模拟一次${demoLabelPrefix}提交失败`:'模拟一次提交失败'} checked={failNext} disabled={readOnly||pending} onChange={setFailNext}/>{bulk&&<DSCheckbox label="模拟一次归档失败" checked={failArchiveOnce} disabled={readOnly||tableBusy} onChange={setFailArchiveOnce}/>}</>,settingsTarget):settingsTarget===undefined?<ExperienceSettings>{detailDemoControls}<DSCheckbox label={demoLabelPrefix?`${demoLabelPrefix}只读`:'演示只读'} checked={restricted||demoReadOnly} disabled={restricted||pending||bulkPending} onChange={setDemoReadOnly}/>{restricted&&<p>当前业务权限或起始方案为只读，体验设置不能解除限制。</p>}<DSCheckbox label={demoLabelPrefix?`模拟一次${demoLabelPrefix}提交失败`:'模拟一次提交失败'} checked={failNext} disabled={readOnly||pending} onChange={setFailNext}/>{bulk&&<DSCheckbox label="模拟一次归档失败" checked={failArchiveOnce} disabled={readOnly||tableBusy} onChange={setFailArchiveOnce}/>}</ExperienceSettings>:null)}<p role="status">{feedback}</p>{lastDeleted&&<DSButton variant="secondary" onClick={()=>{const restored=[...rows];restored.splice(Math.min(lastDeleted.index,restored.length),0,lastDeleted.row);setRows(restored);const index=restored.filter(row=>row.name.includes(keyword)&&(type==='all'||row.type===type)).findIndex(row=>row.id===lastDeleted.row.id);if(index>=0)setPage(Math.floor(index/pageSize)+1);setLastDeleted(null);showFeedback(index>=0?'资源已恢复。':'资源已恢复，当前筛选条件下不可见。')}}>撤销删除</DSButton>}
  <DSDrawer open={editing} onOpenChange={open=>open?setEditing(true):cancel()} title="编辑资源" loading={pending||state==='loading'} footer={state==='loading'?undefined:editorActions(true)}>{state==='loading'?<><DSLoading label="正在读取编辑内容"/><DSButton onClick={()=>setState('ready')}>完成抽屉加载演示</DSButton></>:editor}</DSDrawer>
  <DSDrawer open={advancedOpen} onOpenChange={setAdvancedOpen} title="高级筛选"><DSSelect label="资源类型条件" value={pendingType} onChange={setPendingType} options={['all','数据资源','业务应用','配置项'].map(value=>({value,label:value==='all'?'全部类型':value}))}/><DSButton variant="primary" onClick={()=>{setType(pendingType);setPage(1);setSelected([]);setAdvancedOpen(false);if(state==='filter-invalid')setState('ready')}}>应用筛选</DSButton><DSButton variant="secondary" onClick={()=>setAdvancedOpen(false)}>取消筛选</DSButton></DSDrawer>
  <DSDialog open={bulkConfirm} onOpenChange={setBulkConfirm} title={archiveRequest?.retry?'确认重试归档':'确认批量归档'} loading={bulkPending} footer={<><DSButton variant="secondary" disabled={bulkPending} onClick={()=>setBulkConfirm(false)}>取消归档</DSButton><DSButton variant="primary" loading={bulkPending} onClick={()=>void archive()}>确认归档 {archiveRequest?.items.length??0} 项</DSButton></>}><p>仅处理下列资源。存在依赖的记录会保留并反馈原因。</p><ul>{archiveRequest?.items.map(item=><li key={item.id}>{item.name}</li>)}</ul></DSDialog>
  <DSDialog open={discard} onOpenChange={setDiscard} title="放弃未保存的修改？" footer={<><DSButton variant="secondary" onClick={()=>setDiscard(false)}>继续编辑</DSButton><DSButton semantic="danger" onClick={()=>{setDiscard(false);cancelEdit()}}>放弃修改</DSButton></>}>修改尚未保存，返回会丢弃本次输入。</DSDialog>
  <DSDialog open={deleting} onOpenChange={setDeleting} title="删除资源" footer={<><DSButton variant="secondary" onClick={()=>setDeleting(false)}>取消删除</DSButton><DSButton variant="primary" semantic="danger" onClick={()=>{setLastDeleted(active?{row:active,index:rows.findIndex(row=>row.id===active.id)}:null);setRows(items=>items.filter(row=>row.id!==activeId));setSelected(ids=>ids.filter(id=>id!==activeId));setDeleting(false);back();showFeedback('资源已删除。')}}>确认删除</DSButton></>}>将移除“{active?.name}”，请确认操作对象。</DSDialog>
  <DSToast open={toast} onOpenChange={setToast} message={feedback}/>
 </section>
}

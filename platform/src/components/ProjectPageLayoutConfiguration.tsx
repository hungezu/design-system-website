import {useAccess} from '../app/access-context'
import {AppThemeScope} from '../design-system/theme/AppThemeScope'
import {PreviewScope} from '../design-system/theme/PreviewScope'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {DSAlert,DSButton} from '../runtime'
import {AppSelect} from './AppSelect'
import {ResolvedProjectPage} from './ResolvedProjectPage'
import {useCanEditProjectLayout} from '../pages/ProjectLayoutEditor'
import {parseProjectLayoutDraft,parseProjectLayouts,type ProjectLayouts} from '../services/project-layout'
import {resolveProjectPageLayout,type PageBinding,type PageLayoutOverrides} from '../services/project-page-layout'
import {templateChoices,templateChoice,resolveSceneStructure} from '../services/template-selection'
import type {ProjectSceneHandoffData} from '../services/project-scene-handoff'
import {api,ApiError} from '../services/workspace-api'
import {useUnsavedChanges} from '../examples/useUnsavedChanges'
import sceneSources from '../data/generated/scene-layout-imports.json'
import pageSources from '../data/generated/page-layout-imports.json'
import type {SceneLayoutSource} from '../services/scene-layout-source'
import {sceneLayoutKey} from '../services/scene-layout-delivery'
import {captureProjectShell} from '../services/project-application-shell'
import {ProjectApplicationShell} from '../examples/ProjectApplicationShell'
import type {CSSProperties} from 'react'
import './ProjectPageLayoutConfiguration.css'

export interface PageLayoutConfigurationSelection {pageId:string;sceneId:string;variant:string}
export function ProjectPageLayoutConfiguration({data,onSaved,onOpenChange,onPreviewChange,onSessionChange,blocked=false}:{data:ProjectSceneHandoffData;onSaved:(selection?:PageLayoutConfigurationSelection)=>void;onOpenChange?:(open:boolean)=>void;onSessionChange?:(active:boolean)=>void;blocked?:boolean;onPreviewChange?:(selection:PageLayoutConfigurationSelection|null)=>void}){
 const projectId=data.source.project.id,editable=useCanEditProjectLayout(projectId,data.source.version)
 const access=useAccess(),role=access.projectRole(projectId)
 const retainedAccess=access.visibleProjectIds.includes(projectId)&&(role==='editor'||role==='project-admin')&&data.source.version==='draft'
 const layout=data.projectLayout
 const [open,setOpen]=useState(false)
 const [mounted,setMounted]=useState(false)
 const [session,setSession]=useState({dirty:false,saving:false})
 const summary=useRef<HTMLElement>(null)
 function close(){if(session.saving)return;setMounted(false);setSession({dirty:false,saving:false});setOpen(false);onOpenChange?.(false);onPreviewChange?.(null);requestAnimationFrame(()=>summary.current?.focus())}
 useEffect(()=>()=>onOpenChange?.(false),[onOpenChange])
 useEffect(()=>{onSessionChange?.(open||session.dirty||session.saving);return()=>onSessionChange?.(false)},[open,session.dirty,session.saving,onSessionChange])
 if(!layout||(!editable&&!(mounted&&retainedAccess)))return null
 return <AppThemeScope><details className="page-layout-configuration" data-layout-unsaved={session.dirty || undefined} open={open}><summary ref={summary} aria-disabled={blocked||session.saving||!editable||undefined} title={blocked?'请先结束外框调整':undefined} onClick={event=>{event.preventDefault();if(blocked||session.saving||!editable)return;setMounted(true);setOpen(value=>!value);onOpenChange?.(!open)}}>已有页面内容布局{!open&&session.dirty?' · 有未保存修改':''}</summary>{mounted&&<PageConfiguration key={projectId+'/'+data.source.version} onStateChange={setSession} readOnly={!editable} data={data} onPreviewChange={onPreviewChange} onSaved={onSaved} onCancel={close}/>}</details></AppThemeScope>
}
function PageConfiguration({data,onSaved,onCancel,onPreviewChange,onStateChange,readOnly}:{data:ProjectSceneHandoffData;onSaved:(selection?:PageLayoutConfigurationSelection)=>void;onCancel:()=>void;readOnly:boolean;onStateChange:(state:{dirty:boolean;saving:boolean})=>void;onPreviewChange?:(selection:PageLayoutConfigurationSelection|null)=>void}){
 const incoming=data.projectLayout!,projectId=data.source.project.id
 const [saved,setSaved]=useState(incoming)
 const pages=saved.layouts.pages.filter(page=>!templateChoice(page.id))
 const ids=[...new Set([...pages.map(p=>p.id),...(saved.layouts.pageBindings??[]).filter(b=>!templateChoice(b.pageId)).map(b=>b.pageId)])]
 const [pageId,setPageId]=useState(data.resolvedPageLayout?.pageId??'')
 const [draft,setDraft]=useState<ProjectLayouts>(saved.layouts)
 const [selectedVariant,setSelectedVariant]=useState(data.resolvedPageLayout?.variant??'')
 const [saving,setSaving]=useState(false),[error,setError]=useState(''),[conflict,setConflict]=useState(false),[notice,setNotice]=useState('')
 const pending=useRef<AbortController|null>(null)
 const body=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const measure=()=>{if(body.current){const height=Math.max(260,Math.floor(innerHeight-Math.max(0,body.current.getBoundingClientRect().top)-16));const value=height+'px';if(body.current.style.maxHeight!==value)body.current.style.maxHeight=value}}
  measure();window.addEventListener('resize',measure);window.addEventListener('scroll',measure,true)
  return()=>{window.removeEventListener('resize',measure);window.removeEventListener('scroll',measure,true)}
 },[])
 useEffect(()=>()=>pending.current?.abort(),[])
 const dirty=JSON.stringify(draft)!==JSON.stringify(saved.layouts)
 const releaseGuard=useUnsavedChanges(dirty)
 useEffect(()=>{onStateChange({dirty,saving})},[dirty,saving,onStateChange])
 useEffect(()=>{if(incoming.revision<=saved.revision)return;if(dirty){setConflict(true);setError('页面布局已更新，本次修改仍保留。请读取最新布局后重试。')}else{setSaved(incoming);setDraft(incoming.layouts)}},[incoming,saved.revision,dirty])
 const existing=draft.pageBindings?.filter(b=>b.pageId===pageId)??[]
 const binding=existing.find(b=>b.variant===selectedVariant)??existing[0]
 const sceneId=binding?.sceneId??data.scene.id,choice=templateChoice(sceneId)!
 const variant=binding?.variant??'basic'
 useEffect(()=>{onPreviewChange?.(pageId?{pageId,sceneId,variant}:null)},[pageId,sceneId,variant,onPreviewChange])
 const overrides=binding?.overrides??{}
 let resolved:ReturnType<typeof resolveProjectPageLayout>|undefined
 try{if(binding)resolved=resolveProjectPageLayout(draft,pageId,sceneId,variant)}catch{/* Invalid input remains editable. */}
 function chooseScene(scene:string){update({pageId,sceneId:scene,layoutId:scene as PageBinding['layoutId'],variant:'basic',source:{kind:'existing-implementation',locator:'existing-page/'+pageId}})}
 const structure=resolveSceneStructure(sceneId,resolved?.props.structure)?.value??choice.structures[0].value
 const hasBusinessGeometry=pageId&&(binding?.layoutId==='resource-list'||resolved?.sceneEntry&&resolved.sceneEntry.exportName!=='ProjectPageLayout'&&resolved.sceneEntry.exportName!=='GroupedTableExample')
 const artifact=binding?((sceneSources as Record<string,Record<string,Omit<SceneLayoutSource,'files'>>>)[binding.layoutId]?.[sceneLayoutKey(variant,'ready',resolved?.props.structure)]??(pageSources as Record<string,Omit<SceneLayoutSource,'files'>>)[binding.layoutId]):undefined
 const approved=(data.approvedComponents as Array<{runtimeExport?:string}>).map(item=>item.runtimeExport)
 const missing=artifact?.imports.runtimeExports.filter(name=>!approved.includes(name))??[]
 const previewShell=captureProjectShell(projectId,data.source.version,{revision:saved.revision,layouts:draft},sceneId,pageId,data.projectShell?.navigation??null)
 function update(next:PageBinding){
  setDraft(current=>({...current,pageBindings:[...(current.pageBindings??[]).filter(b=>!(b.pageId===pageId&&b.variant===variant)),next]}))
  setSelectedVariant(next.variant);setNotice('');if(!conflict)setError('')
 }
 function changeOverride(key:keyof PageLayoutOverrides,value:string|number|undefined){
  const next={...overrides};if(value===undefined)delete next[key];else Object.assign(next,{[key]:value})
  update({...binding??{pageId,sceneId,layoutId:sceneId as PageBinding['layoutId'],variant,source:{kind:'existing-implementation',locator:'existing-page/'+pageId}},...(Object.keys(next).length?{overrides:next}:{overrides:undefined})})
 }
 async function save(){
  if(readOnly||saving||!dirty||conflict)return
  const invalid=body.current?.querySelector<HTMLInputElement>('input:invalid');if(invalid){invalid.reportValidity();invalid.focus();return}
  try{
   const layouts=parseProjectLayouts(draft),controller=new AbortController();pending.current=controller;setSaving(true);setError('')
   const result=parseProjectLayoutDraft(await api(`/projects/${encodeURIComponent(projectId)}/layouts`,{method:'PUT',body:{layouts,revision:saved.revision},signal:controller.signal}))
   if(controller.signal.aborted)return
   releaseGuard();setSaved(result);setDraft(result.layouts);setNotice('页面布局已保存。');window.dispatchEvent(new CustomEvent('project-layout-saved',{detail:{projectId,version:'draft'}}));onSaved({pageId,sceneId,variant})
  }catch(failure){if(pending.current?.signal.aborted)return;setError(failure instanceof Error?failure.message:'保存失败，请重试。');setConflict(failure instanceof ApiError&&failure.status===409)}finally{setSaving(false)}
 }
 if(!ids.length)return <p>此项目尚未提供已有页面映射。请先接入项目已有页面资料。</p>
 const sizes:Array<[keyof PageLayoutOverrides,string,number,number]>=[['contentMaxWidth','内容宽度（px）',320,1600],['pagePadding','页边距（px）',0,48]]
 if((sceneId==='template-list'&&structure==='left')||(sceneId==='template-ai-chat'&&structure==='inline')||sceneId==='template-tree')sizes.push(['sideWidth',sceneId==='template-tree'?'树栏宽度':sceneId==='template-ai-chat'?'助手宽度':'筛选栏宽度',160,480])
 if((sceneId==='template-detail'&&structure==='split')||sceneId==='template-tree'||(sceneId==='template-ai-chat'&&structure==='inline'))sizes.push(['splitGap','栏间距',0,48])
 if(sceneId==='template-detail'&&structure==='split')sizes.push(['mainRatio','主栏占比（%）',50,80])
 const defaults:Partial<Record<keyof PageLayoutOverrides,string|number>>={contentMaxWidth:sceneId==='template-form'?560:sceneId==='template-detail'?(structure==='split'?1120:960):'自适应',pagePadding:sceneId==='template-list'?(data.theme.tokens['--spacing-16']??'沿用项目间距'):(resolved?.shell.frameGap??draft.shell.frameGap),sideWidth:sceneId==='template-ai-chat'?320:sceneId==='template-tree'?240:224,splitGap:binding?.layoutId==='resource-list'?16:sceneId==='template-detail'?32:24,mainRatio:sceneId==='template-detail'?'自适应':66}
 return <div className="page-layout-configuration__body" ref={body}>
  <div className="page-layout-configuration__selection"><label>正在编辑的已有页面<AppSelect aria-label="正在编辑的已有页面" disabled={saving||readOnly} value={pageId} onChange={event=>{if(event.target.value===pageId)return;if(dirty&&!window.confirm('放弃当前页面内容布局修改并切换页面？'))return;setDraft(saved.layouts);setPageId(event.target.value);setSelectedVariant('');setError('');setConflict(false)}}><option value="">请选择已有页面</option>{ids.map(id=><option key={id} value={id}>{pages.find(p=>p.id===id)?.name??id}</option>)}</AppSelect></label>
   {pageId&&<label>该页面所属场景<AppSelect aria-label="该页面所属场景" disabled={saving||readOnly} value={binding?sceneId:''} onChange={event=>chooseScene(event.target.value)}><option value="" disabled>请选择场景布局</option>{templateChoices.map(scene=><option key={scene.id} value={scene.id}>{scene.title}</option>)}</AppSelect></label>}
   {existing.length>1&&<label>已有视图<AppSelect aria-label="已有页面视图" disabled={saving||readOnly} value={variant} onChange={event=>{if(event.target.value===variant)return;if(dirty&&!window.confirm('放弃当前视图内容布局修改并切换视图？'))return;setDraft(saved.layouts);setSelectedVariant(event.target.value);setError('');setConflict(false)}}>{existing.map(b=><option key={b.variant} value={b.variant}>{pages.find(page=>page.id===b.pageId)?.variants.find(view=>view.id===b.variant)?.name??(b.variant==='table'?'表格':b.variant==='cards'?'卡片':templateChoice(b.sceneId)?.layouts.find(view=>view.value===b.variant)?.label??'默认视图')}</option>)}</AppSelect></label>}
  </div>
  {hasBusinessGeometry&&<div className="page-layout-configuration__choices" role="group" aria-label="页面结构布局">{choice.structures.map(item=><button type="button" disabled={saving||readOnly} aria-pressed={structure===item.value} key={item.value} onClick={()=>changeOverride('structure',item.value)}><span className="page-layout-configuration__thumbnail" data-structure={item.value} aria-hidden="true"><i/><i/><i/></span>{item.label}</button>)}</div>}
  {pageId&&<div className="page-layout-configuration__workspace"> <div className="page-layout-configuration__preview" aria-label="页面布局即时预览" style={{'--scene-content-inset':(resolved?.shell.frameGap??draft.shell.frameGap)+'px'} as CSSProperties}>{missing.length?<p role="status">当前项目尚未批准此布局需要的组件：{missing.join('、')}。请由项目管理员按现有组件入口确认。</p>:resolved?<PreviewScope vars={data.theme.tokens}><ProjectApplicationShell config={previewShell} geometry={resolved.shell}><div className="template-preview-shell a3-preview scene-workspace" data-scene={sceneId}><ResolvedProjectPage settingsTarget={null} data={{...data,layoutArtifact:undefined,projectLayout:{revision:saved.revision,layouts:draft},projectShell:previewShell,resolvedPageLayout:resolved}}/></div></ProjectApplicationShell></PreviewScope>:<p>选择布局后预览已有页面。</p>}</div>
   <fieldset disabled={saving||readOnly||!binding} className="page-layout-configuration__settings"><legend>本页覆盖</legend>{sizes.map(([key,label,min,max])=><label key={key}>{key==='mainRatio'?label:label.includes('px')?label:label+'（px）'}<input type="number" min={min} max={max} step={1} placeholder={'继承：'+(resolved?.props[key as keyof typeof resolved.props]??defaults[key]??'默认')} value={overrides[key]??''} onChange={event=>changeOverride(key,event.target.value===''?undefined:event.target.valueAsNumber)}/></label>)}</fieldset>
  </div>}
  {error&&<DSAlert tone="error" title="页面布局保存失败"><p>{error}</p>{conflict&&<DSButton type="button" variant="secondary" onClick={()=>{if(!dirty||window.confirm('放弃本次布局修改并读取最新配置？')){releaseGuard();onCancel();onSaved()}}}>读取最新布局</DSButton>}</DSAlert>}
  <footer className="page-layout-configuration__footer"><span role="status">{notice||(dirty?'有未保存修改':pageId?binding?'使用已保存配置':'此页面尚未映射布局':'请先选择已有页面')}</span><DSButton type="button" variant="tertiary" disabled={saving||!binding} onClick={()=>{if(!binding)return;const {overrides:_overrides,...inherited}=binding;update(inherited);}}>恢复继承</DSButton><DSButton type="button" variant="secondary" disabled={saving||readOnly} onClick={()=>{releaseGuard();setDraft(saved.layouts);setError('');setNotice('已取消本次布局修改。');onCancel()}}>取消</DSButton><DSButton type="button" variant="primary" loading={saving} disabled={readOnly||!dirty||conflict||!pageId} onClick={()=>void save()}>保存页面内容布局</DSButton></footer>
 </div>
}

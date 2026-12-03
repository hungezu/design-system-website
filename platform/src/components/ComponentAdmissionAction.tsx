import{useEffect,useRef,useState}from'react'
import{Link}from'react-router-dom'
import{useAccess}from'../app/access-context'
import{DSButton}from'../runtime'
import{api}from'../services/workspace-api'
import{resolveComponentAdmission}from'../services/component-admission'
import{isStaticDemo}from'../services/environment'
import type{ProjectConfig}from'../types/design-system'
export function ComponentAdmissionAction({project,componentId,historical}:{project:ProjectConfig;componentId:string;historical:boolean}){
 const access=useAccess(),target=resolveComponentAdmission(componentId),pending=useRef<AbortController|null>(null)
 const [busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState('')
 useEffect(()=>{setBusy(false);setSaved(false);setError('');return()=>{pending.current?.abort();pending.current=null}},[project.id,componentId,historical])
 if(!target)return null
 if(isStaticDemo)return <p>公开演示只读；组件启用需在获准的项目工作区执行，不会修改后台。</p>
 const canonicalName=target.component.name
 if(historical)return <p>此冻结版本保持不变。<Link to={`/projects/${encodeURIComponent(project.id)}/components/${encodeURIComponent(componentId)}?version=draft`}>转到当前草稿核对{canonicalName}</Link></p>
 const add=async()=>{
  if(pending.current||saved||access.projectRole(project.id)!=='project-admin')return
  const controller=new AbortController();pending.current=controller;setBusy(true);setError('');let applied=false
  try{
   await api(`/projects/${encodeURIComponent(project.id)}/components`,{method:'POST',body:{componentIds:[target.canonicalId],baseComponentIds:project.componentIds},signal:controller.signal})
   applied=true;if(!controller.signal.aborted)setSaved(true)
   await access.refresh()
  }catch(reason){if(!controller.signal.aborted)setError(applied?'已加入草稿，但页面未能重新读取；请刷新后确认。':reason instanceof Error?reason.message:'启用失败，请重新读取项目后重试。')}
  finally{if(pending.current===controller){pending.current=null;setBusy(false)}}
 }
 return <div>
  {target.alias&&<p>{target.alias.runtimeExport} 是 {canonicalName} 的兼容调用，使用批准ID {target.canonicalId}，不另建批准项。</p>}
  {project.componentIds.includes(target.canonicalId)?<p>当前草稿已收录{canonicalName}。</p>:access.projectReadState==='ready'&&access.projectRole(project.id)==='project-admin'?<DSButton variant="secondary" loading={busy} disabled={saved} onClick={()=>void add()}>将{canonicalName}加入当前草稿</DSButton>:<p>请联系项目管理员收录{canonicalName}。</p>}
  <p>只修改当前项目草稿；需发布新版本并取得匹配组件包，旧冻结版本保持不变。</p>
  {saved&&<p role="status">已加入当前草稿，尚未发布新版本。</p>}{error&&<p role="alert">{error}</p>}
 </div>
}

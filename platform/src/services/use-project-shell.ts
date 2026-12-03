import {projectNavigationSource} from './project-navigation-source'
import {useEffect,useState} from 'react'
import {useSearchParams} from 'react-router-dom'
import {useProject} from '../app/project-context'
import {api} from './workspace-api'
import {parseProjectLayoutDraft,type ProjectLayoutDraft} from './project-layout'
import type {DesignMarkdownReference} from './design-markdown-import'
import {captureProjectShell,type CapturedProjectShell} from './project-application-shell'

/** No cross-project cache and no current-draft fallback for frozen versions. */
export function useProjectShell():{key:string;config?:CapturedProjectShell;layout?:ProjectLayoutDraft;error?:string;loading?:boolean} {
 const {project,release,loadReleaseAsset}=useProject(),[params]=useSearchParams()
 const version=params.get('version')??'draft',key=project.id+'/'+version
 const [attempt,setAttempt]=useState(0),[result,setResult]=useState<{key:string;config?:CapturedProjectShell;layout?:ProjectLayoutDraft;error?:string}>()
 useEffect(()=>{const listener=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail?.projectId===project.id&&detail?.version===version)setAttempt(n=>n+1)};window.addEventListener('project-layout-saved',listener);return()=>window.removeEventListener('project-layout-saved',listener)},[project.id,version])
 useEffect(()=>{const controller=new AbortController();if(version!=='draft'&&release?.version!==version)return
  const request=version==='draft'?Promise.all([api(`/projects/${encodeURIComponent(project.id)}/layouts`,{signal:controller.signal}),api<DesignMarkdownReference|null>(`/projects/${encodeURIComponent(project.id)}/draft/design-md/reference`,{signal:controller.signal})]).then(([data,reference])=>{const layout=parseProjectLayoutDraft(data);return {layout,config:captureProjectShell(project.id,version,layout,undefined,undefined,projectNavigationSource(layout.layouts,reference??undefined))}}):loadReleaseAsset<{projectShell?:CapturedProjectShell;projectLayout?:ProjectLayoutDraft}>('layout.json').then(asset=>({config:asset.projectShell,layout:asset.projectLayout}))
  request.then(data=>{if(!controller.signal.aborted)setResult({key,...data})}).catch(error=>{if(!controller.signal.aborted)setResult({key,error:error instanceof Error?error.message:String(error)})})
  return()=>controller.abort()
 },[key,project.id,version,release?.version,loadReleaseAsset,attempt])
 return result?.key===key?result:{key,loading:true}
}

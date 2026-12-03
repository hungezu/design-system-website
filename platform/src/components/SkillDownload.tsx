import{useEffect,useState}from'react'
import{DSButton}from'../runtime'
import{publicAssetUrl}from'../services/environment'
import './SkillDownload.css'
type SkillManifest={name:string;version:string;archive:string;sha256:string}
export function SkillDownload({label='下载 Skill',compact=false}:{label?:string;compact?:boolean}){
 const[manifest,setManifest]=useState<SkillManifest|null>(null),[failed,setFailed]=useState(false),[attempt,retry]=useState(0)
 useEffect(()=>{
  const controller=new AbortController();setManifest(null);setFailed(false)
  void fetch(publicAssetUrl('downloads/team-skill.json'),{signal:controller.signal,cache:'no-store',credentials:'omit'})
   .then(async response=>{if(!response.ok)throw Error('Unavailable');return response.json()})
   .then(value=>{
    if(value.name!=='project-resource-list'||!/^\d+\.\d+\.\d+$/.test(value.version)||value.archive!==`${value.name}-${value.version}.zip`||!/^[a-f0-9]{64}$/.test(value.sha256))throw Error('Invalid manifest')
    if(!controller.signal.aborted)setManifest({name:value.name,version:value.version,archive:value.archive,sha256:value.sha256})
   }).catch(()=>{if(!controller.signal.aborted)setFailed(true)})
  return()=>controller.abort()
 },[attempt])
 return <section className={`skill-download${compact?' skill-download--compact':''}`} aria-label="通用 Skill 下载">
  {manifest?<div className="skill-download__resource"><a className={compact?'secondary-action':undefined} href={publicAssetUrl(`downloads/${manifest.archive}`)} download={manifest.archive}>{label}</a><small>v{manifest.version}</small></div>:failed?<div role="status">Skill 暂时无法下载。<DSButton size="sm" variant="tertiary" onClick={()=>retry(value=>value+1)}>重试</DSButton></div>:<p role="status">正在读取 Skill…</p>}
  {!compact&&<p>通用工作流与规划指南；不含项目规范、主题或组件包。</p>}
  {!compact&&manifest&&<details><summary>文件信息</summary><code>SHA-256 {manifest.sha256}</code></details>}
 </section>
}

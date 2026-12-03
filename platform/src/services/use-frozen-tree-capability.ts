import {useCallback,useEffect,useMemo,useState} from 'react'
import {useProject} from '../app/project-context'
type CapturedComponents={projectId?:string;releaseVersion?:string;availableComponents?:Array<{id:string;props?:Array<{name:string}>}>}
/** Only the new tree template requests this capability; never backfill old packages. */
export function useFrozenTreeCapability(enabled:boolean,version:string){
 const {project,release,loadReleaseAsset}=useProject()
 const [attempt,setAttempt]=useState(0),retry=useCallback(()=>setAttempt(value=>value+1),[])
 const episode=useMemo(()=>({enabled,version,projectId:project.releaseProjectId,release,loadReleaseAsset,attempt}),[enabled,version,project.releaseProjectId,release,loadReleaseAsset,attempt])
 const [result,setResult]=useState<{episode:typeof episode;reason:string;error:boolean}|null>(null)
 useEffect(()=>{if(!enabled||release?.version!==version||release.projectId!==project.releaseProjectId)return;let active=true;Promise.all([loadReleaseAsset<CapturedComponents>('manifest.json'),loadReleaseAsset<CapturedComponents>('components.json')]).then(([manifest,components])=>{if(!active)return;if([manifest,components].some(value=>value.projectId!==project.releaseProjectId||value.releaseVersion!==version))throw Error('树组件资料与所选项目/版本不一致。');const approved=manifest.availableComponents?.some(item=>item.id==='tree'),props=components.availableComponents?.find(item=>item.id==='tree')?.props?.map(prop=>prop.name)??[];setResult({episode,error:false,reason:!approved?'本版未批准树组件。':['selectedKeys','expandedKeys','onExpandedChange','disallowEmptySelection'].every(prop=>props.includes(prop))?'':'本版未提供此任务所需的受控树选择与展开能力。'})}).catch(error=>{if(active)setResult({episode,error:true,reason:error instanceof Error?error.message:'本版树组件资料读取失败。'})});return()=>{active=false}},[episode,enabled,version,release,project.releaseProjectId,loadReleaseAsset])
 const current=result?.episode===episode?result:null
 return {loading:enabled&&!current,reason:enabled?current?.reason??'':'',error:enabled&&Boolean(current?.error),retry}
}

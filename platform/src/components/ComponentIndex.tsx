import { ArrowRight } from 'lucide-react'
import {useEffect,useRef} from 'react'
import { Link,useLocation,useNavigationType } from 'react-router-dom'
import {captureComponentDirectory,restoreComponentDirectory} from '../services/component-directory-return'
import { componentDisplayName, COMPONENT_GROUPS } from '../design-system/component-catalog'
import { ComponentThumbnail } from './ComponentThumbnail'

type Item={componentId:string;runtimeExport:string;implementation:string;group:string}
export function ComponentIndex({items,href,state,account=''}:{items:readonly Item[];href:(id:string)=>string;state:unknown;projectScope?:boolean;account?:string}) {
  const location=useLocation(),action=useNavigationType(),root=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const entry={...location,account};let cancel=()=>{}
    const restore=(navigation:string)=>{cancel();if(root.current)cancel=restoreComponentDirectory(root.current,entry,navigation)}
    restore(action)
    const pageshow=()=>restore('POP');window.addEventListener('pageshow',pageshow)
    return ()=>{cancel();window.removeEventListener('pageshow',pageshow)}
  },[location,account,action,items])
  return <div className="component-index-groups" ref={root}>
    {COMPONENT_GROUPS.map((group,groupIndex)=>{const members=items.filter(item=>item.group===group);if(!members.length)return null;return <section className="component-index-group" aria-labelledby={`component-group-heading-${groupIndex}`} key={group}>
      <header className="component-index-group__heading"><h2 id={`component-group-heading-${groupIndex}`}>{group}</h2><span>{members.length} 个组件</span></header>
      <div className="component-index-grid">
    {members.map((item,index)=><Link key={item.componentId} data-component-id={item.componentId} id={index===0?`group-${groupIndex}`:undefined} className="component-index-card" to={href(item.componentId)} state={state} onClick={event=>{if(event.currentTarget.target&&event.currentTarget.target!=='_self')return;captureComponentDirectory({...location,account},item.componentId,href(item.componentId),event)}}>
      <ComponentThumbnail id={item.componentId}/>
      <span className="component-index-card__caption"><span className="component-index-card__identity"><strong>{item.group === '图表'?componentDisplayName(item.componentId).split(' ')[0]:componentDisplayName(item.componentId)}</strong><code>{item.runtimeExport.replace(/^DS/,'')}</code></span><ArrowRight size={22} aria-hidden="true"/></span>
      {item.implementation!=='implemented'&&<span className="component-index-card__status">能力状态见详情</span>}
    </Link>)}
      </div>
    </section>})}
  </div>
}

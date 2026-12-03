import type {SearchEntry} from './search-return'
import {watchReturnInterruption} from './search-return'
type Activation={button:number;metaKey:boolean;ctrlKey:boolean;altKey:boolean;shiftKey:boolean;defaultPrevented:boolean}
interface ComponentReturn {entry:SearchEntry;target:string;componentId:string;top:number;left:number;token:string;explicit?:boolean}
const storageKey='workspace.component-directory-return.v1'
const url=(entry:Pick<SearchEntry,'pathname'|'search'|'hash'>)=>entry.pathname+entry.search+entry.hash
function read():ComponentReturn|null {
 try {const value=JSON.parse(sessionStorage.getItem(storageKey)??'null') as ComponentReturn|null
  return value && typeof value.entry?.account==='string' && /^\/(?:projects\/[^/?#]+\/)?components$/.test(value.entry.pathname) && typeof value.entry.key==='string' && typeof value.entry.search==='string' && typeof value.entry.hash==='string' && typeof value.target==='string' && value.target.startsWith(value.entry.pathname+'/') && /^[a-z0-9-]+$/.test(value.componentId) && Number.isFinite(value.top) && Number.isFinite(value.left) && typeof value.token==='string' ? value:null
 } catch {return null}
}
function clear(origin?:ComponentReturn){if(!origin||read()?.token===origin.token)try{sessionStorage.removeItem(storageKey)}catch{/* unavailable storage has no pending return */}}
export function captureComponentDirectory(entry:SearchEntry,componentId:string,target:string,event:Activation){
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
 const origin:ComponentReturn={entry,target,componentId,top:window.scrollY,left:window.scrollX,token:crypto.randomUUID()}
 try{sessionStorage.setItem(storageKey,JSON.stringify(origin))}catch{/* normal navigation remains available */}
}
export function componentDirectoryReturnFor(entry:SearchEntry,action:string){const origin=read();return origin&&(origin.explicit===true||action==='POP'&&origin.entry.key===entry.key)&&origin.entry.account===entry.account&&url(origin.entry)===url(entry)?origin:null}
export function prepareComponentDirectoryReturn(entry: SearchEntry, event: Activation) {
 if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return null
 const origin = read()
 if (!origin || origin.entry.account !== entry.account) return null
 const target = new URL(origin.target, window.location.origin)
 if (target.pathname !== entry.pathname || target.searchParams.get('version') !== new URLSearchParams(entry.search).get('version')) return null
 try { sessionStorage.setItem(storageKey, JSON.stringify({ ...origin, explicit: true })) } catch { return null }
 return url(origin.entry)
}
/** Called by the shell before its default title/scroll RAF. */
export function visitComponentDirectoryEntry(entry:SearchEntry,action:string){
 if(componentDirectoryReturnFor(entry,action))return true
 const origin=read();if(origin&&(origin.entry.account!==entry.account||origin.target!==url(entry)))clear(origin)
 return false
}
export function restoreComponentDirectory(root:HTMLElement,entry:SearchEntry,action:string){
 const origin=componentDirectoryReturnFor(entry,action);if(!origin)return ()=>{}
 const stop=watchReturnInterruption(()=>clear(origin))
 const frame=requestAnimationFrame(()=>{
  stop();if(!root.isConnected||read()?.token!==origin.token||!componentDirectoryReturnFor(entry,action))return
  if(document.querySelector('[role="dialog"],[role="alertdialog"]')||(document.activeElement&&document.activeElement!==document.body)){clear(origin);return}
  const target=[...root.querySelectorAll<HTMLAnchorElement>('a[data-component-id]')].find(link=>link.dataset.componentId===origin.componentId&&link.getAttribute('aria-disabled')!=='true')
  clear(origin)
  if(target){target.focus({preventScroll:true});window.scrollTo({left:origin.left,top:origin.top,behavior:'auto'})}
 })
 return ()=>{cancelAnimationFrame(frame);stop()}
}

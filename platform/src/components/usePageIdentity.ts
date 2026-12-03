import {useLayoutEffect,type RefObject} from 'react'

/** Read the already-authorized rendered page, never a cached route object's name. */
export function usePageIdentity(root:RefObject<HTMLElement|null>,navigationKey:string,scope?:string){
 useLayoutEffect(()=>{
  const element=root.current;if(!element)return
  let frame=0
  const update=()=>{
   frame=0
   const main=element.querySelector('main.content'),heading=main?.querySelector('h1:not([data-title-ignore])')
   const name=heading?.textContent?.trim()||'正在读取页面'
   const restricted=Boolean(main?.querySelector('.a1-recovery,.route-state'))
   const authorizedScope=!restricted?scope:undefined
   const next=[authorizedScope?.startsWith(name+' / ')?undefined:name,authorizedScope,'设计规范管理平台'].filter(Boolean).join(' · ')
   if(document.title!==next)document.title=next
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
  update();const observer=new MutationObserver(schedule);observer.observe(element,{childList:true,subtree:true,characterData:true})
  return()=>{cancelAnimationFrame(frame);observer.disconnect();document.title='设计规范管理平台'}
 },[root,navigationKey,scope])
}

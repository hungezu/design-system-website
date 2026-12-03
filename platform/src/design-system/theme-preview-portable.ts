import type {useRef,useState,useLayoutEffect,RefObject} from 'react'
export interface ScopeBrand {brand:boolean;color:string}
export const THEME_PREVIEW_CONFIG={sample:'#165DFF',brandLabel:'品牌主色',sampleLabel:'示例色',brandTrigger:'预览品牌色',sampleTrigger:'预览示例色'} as const
/** Self-contained function: its emitted JS is reused by public-package calls. No website context. */
export function readScopeBrandColor(element:HTMLElement|null,fallback:string):ScopeBrand{
 if(!element||typeof window==='undefined')return {brand:false,color:fallback}
 let scope=element.parentElement
 while(scope&&!scope.style.getPropertyValue('--brand-primary').trim())scope=scope.parentElement
 if(!scope)return {brand:false,color:fallback}
 const resolved=getComputedStyle(element).getPropertyValue('--brand-primary').trim()||scope.style.getPropertyValue('--brand-primary').trim()
 // An unresolved inner scope must not borrow the outer project's concrete brand.
 if(!resolved||resolved.includes('var(')||! /^(#[\da-f]{3,8}$|rgba?\(|hsla?\()/i.test(resolved))return {brand:false,color:fallback}
 const probe=element.ownerDocument.createElement('span');probe.style.color=resolved
 return probe.style.color?{brand:true,color:resolved}:{brand:false,color:fallback}
}
export type ThemeReader=typeof readScopeBrandColor
export type ThemeHooks={useRef:typeof useRef;useState:typeof useState;useLayoutEffect:typeof useLayoutEffect}
/** Only arguments + browser globals are referenced, so the same function can be emitted without private imports. */
export function useScopeBrandColor(hooks:ThemeHooks,read:ThemeReader,sample:string,initialElement:HTMLDivElement|null):ScopeBrand&{host:RefObject<HTMLDivElement|null>}{
 const host=hooks.useRef(initialElement),[value,setValue]=hooks.useState<ScopeBrand>({brand:false,color:sample})
 hooks.useLayoutEffect(()=>{
  const [update]=[()=>{const next=read(host.current,sample);setValue(previous=>previous.brand===next.brand&&previous.color===next.color?previous:next)}]
  update()
  const observer=typeof MutationObserver==='undefined'?undefined:new MutationObserver(update)
  let ancestor=host.current?.parentElement
  while(ancestor){observer?.observe(ancestor,{attributes:true,attributeFilter:['style','class']});ancestor=ancestor.parentElement}
  window.addEventListener('resize',update)
  return()=>{observer?.disconnect();window.removeEventListener('resize',update)}
 },[read,sample])
 return {...value,host}
}

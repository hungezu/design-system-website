import {createElement,cloneElement,isValidElement,useState,type ElementType,type ReactNode} from 'react'
import * as DS from '../runtime'
import {navigationVariantPlan,type NavigationPlan} from '../design-system/navigation-variant-plan'
import {NAVIGATION_REFERENCE_VARIANTS} from '../design-system/navigation-reference-variants'
import {NavigationReferenceExample} from '../design-system/primitives/Navigation/NavigationReferenceExamples'
import {ThemePreviewExample} from './ThemePreviewExample'
const record=(value:unknown):value is Record<string,unknown>=>value!==null&&typeof value==='object'&&!Array.isArray(value)
export function DeclarativeTaskExample({plan}:{plan:NavigationPlan}){
 const [model,setModel]=useState(plan.initial)
 function resolve(value:unknown,current=model,argument?:Record<string,unknown>):unknown{
  if(Array.isArray(value))return value.map(item=>resolve(item,current,argument))
  if(!record(value))return value
  if(value.kind==='state')return current[String(value.key)]
  if(value.kind==='not')return !current[String(value.key)]
  if(value.kind==='when')return resolve(current[String(value.key)]?value.yes:value.no,current,argument)
  if(value.kind==='argument')return argument?.[String(value.path)]
  if(value.kind==='index')return (resolve(value.items,current,argument) as unknown[])[Number(current[String(value.key)])]
  if(value.kind==='lookup')return (value.values as Record<string,unknown>)[String(current[String(value.key)])]??value.fallback
  if(value.kind==='render-item')return (item:Record<string,unknown>)=>resolve(value.view,current,item)
  if(value.kind==='action')return (next:unknown)=>setModel(previous=>({...previous,...Object.fromEntries(Object.entries(value.patch as Record<string,unknown>).map(([key,item])=>[key,resolve(item,previous,argument)])),...(value.argumentKey?{[String(value.argumentKey)]:next}:{})}))
  if(value.kind==='node'){
   const tag=String(value.tag),component=(tag.startsWith('DS')?DS[tag as keyof typeof DS]:tag) as ElementType
   const props=Object.fromEntries(Object.entries(value.props as Record<string,unknown>).map(([key,item])=>[key,resolve(item,current,argument)]))
   return createElement(component,props,...(value.children as unknown[]).map((child,index)=>{const resolved=resolve(child,current,argument);return isValidElement(resolved)?cloneElement(resolved,{key:index}):resolved as ReactNode}))
  }
  return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,resolve(item,current,argument)]))
 }
 return resolve(plan.view) as ReactNode
}
export function NavigationVariantExample({id,componentId,variant='default',disabled=false}:{id?:string;componentId?:string;variant?:string;disabled?:boolean}){
 const key=id??componentId??'',plan=navigationVariantPlan(key,variant,disabled)
 if(key==='preview-trigger'&&variant!=='resource-preview')return <ThemePreviewExample variant={variant} disabled={disabled}/>
 if(NAVIGATION_REFERENCE_VARIANTS[key]?.some(item=>item.id===variant)&&['menu','preview-trigger','page-container'].includes(key))return <NavigationReferenceExample componentId={key as 'menu'|'preview-trigger'|'page-container'} variant={variant} disabled={disabled}/>
 return plan?<DeclarativeTaskExample key={key+':'+variant} plan={plan}/>:null
}

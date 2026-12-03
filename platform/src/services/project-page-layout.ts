import type { ProjectLayouts, ProjectShell } from './project-layout'
import {SCENE_LAYOUT_REGISTRY,resolveSceneLayout} from '../examples/scene-layout-registry'
import {templateChoice,resolveSceneStructure,type SceneStructure} from './template-selection'

export const PAGE_LAYOUT_REGISTRY = {
 'wide-reading': {scene:'template-detail',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
 'narrow-form': {scene:'template-form',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
 'document-split': {scene:'template-ai-chat',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
 'three-pane-reading': {scene:'template-list',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
 'document-reader': {scene:'template-detail',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
 'resource-list': {scene:'template-list',path:'src/examples/SavedListLayoutAdapter.tsx',exportName:'SavedListLayoutAdapter',business:'local-demo'},
 'central-answer': {scene:'template-ai-chat',path:'src/examples/ProjectPageLayouts.tsx',exportName:'ProjectPageLayout',business:'host-provided'},
} as const
export type PageLayoutId=keyof typeof PAGE_LAYOUT_REGISTRY
export type ScenePageLayoutId=keyof typeof SCENE_LAYOUT_REGISTRY
export type ProjectPageLayoutSelectionId=PageLayoutId|ScenePageLayoutId
export function isScenePageLayout(id:string):id is ScenePageLayoutId{return Object.hasOwn(SCENE_LAYOUT_REGISTRY,id)}
export function resolveProjectPageShell(layouts:ProjectLayouts,sceneId:string,pageId?:string):ProjectShell{
 return {...layouts.shell,...layouts.pages.find(p=>p.id===sceneId)?.shell,...(pageId?layouts.pages.find(p=>p.id===pageId)?.shell:undefined)}
}
export interface PageLayoutOverrides {contentMaxWidth?:number;readerWidth?:number;splitGap?:number;pagePadding?:number;sideWidth?:number;mainRatio?:number;structure?:SceneStructure}
export interface PageBinding {pageId:string;sceneId:string;layoutId:ProjectPageLayoutSelectionId;variant:string;overrides?:PageLayoutOverrides;source:{kind:'project-reference'|'existing-implementation';referenceRevision?:number;locator:string}}
export function parsePageBindings(value:unknown):PageBinding[]{
 if(!Array.isArray(value)||value.length>24)throw new Error('页面映射须为不超过24项的数组。')
 const seen=new Set<string>()
 return value.map(item=>{
  if(!item||typeof item!=='object')throw new Error('页面映射格式无效。')
  const b=item as PageBinding
  if(Object.keys(b).some(k=>!['pageId','sceneId','layoutId','variant','source','overrides'].includes(k))||typeof b.pageId!=='string'||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.pageId)||b.pageId.length>60||seen.has(b.pageId+'/'+b.variant))throw new Error('页面映射标识无效或重复。')
  const sceneLayout=isScenePageLayout(b.layoutId)
  const matches=sceneLayout
   ? b.layoutId===b.sceneId&&!!templateChoice(b.sceneId)?.layouts.some(layout=>layout.value===b.variant)&&!!resolveSceneLayout(b.sceneId,b.variant)
   : Object.hasOwn(PAGE_LAYOUT_REGISTRY,b.layoutId)&&PAGE_LAYOUT_REGISTRY[b.layoutId as PageLayoutId].scene===b.sceneId&&(b.layoutId==='resource-list'?['table','cards']:['basic']).includes(b.variant)
  if(!matches)throw new Error('页面映射的场景与真实布局不匹配。')
  if(!b.source||!['project-reference','existing-implementation'].includes(b.source.kind)||typeof b.source.locator!=='string'||!b.source.locator.trim()||b.source.locator.length>300||Object.keys(b.source).some(k=>!['kind','referenceRevision','locator'].includes(k))||(b.source.referenceRevision!==undefined&&(!Number.isSafeInteger(b.source.referenceRevision)||b.source.referenceRevision<1)))throw new Error('页面映射缺少有效来源。')
  if(b.overrides!==undefined){
   if(!b.overrides||typeof b.overrides!=='object'||Array.isArray(b.overrides))throw new Error('页面结构覆盖无效。')
   const bounds:Record<string,[number,number]>={contentMaxWidth:[320,1600],readerWidth:[160,400],splitGap:[0,48],pagePadding:[0,48],sideWidth:[160,480],mainRatio:[50,80]}
   for(const [key,value] of Object.entries(b.overrides)){
    if(key==='structure'){if((!sceneLayout&&b.layoutId!=='resource-list')||typeof value!=='string'||!resolveSceneStructure(b.sceneId,value)||(sceneLayout&&resolveSceneLayout(b.sceneId,b.variant)?.exportName==='ProjectPageLayout'))throw new Error('页面结构与场景不匹配。结构模板不替代完整业务布局。')}
    else if(!bounds[key]||typeof value!=='number'||!Number.isInteger(value)||value<bounds[key][0]||value>bounds[key][1])throw new Error('页面结构覆盖无效。')
   }
  }
  seen.add(b.pageId+'/'+b.variant);return {pageId:b.pageId,sceneId:b.sceneId,layoutId:b.layoutId,variant:b.variant,source:{...b.source},...(b.overrides?{overrides:{...b.overrides}}:{})}
 })
}
export function resolveProjectPageLayout(layouts:ProjectLayouts,pageId:string,sceneId:string,variant:string){
 const bindings=layouts.pageBindings?.filter(b=>b.pageId===pageId)??[]
 if(!bindings.length)throw new Error('PAGE_LAYOUT_UNMAPPED: 本版本未映射所选页面布局。')
 const binding=bindings.find(b=>b.variant===variant)
 if(!binding)throw new Error('PAGE_LAYOUT_CONFLICT: 所选页面没有此布局变体。')
 if(binding.sceneId!==sceneId||binding.variant!==variant)throw new Error('PAGE_LAYOUT_CONFLICT: 页面与场景/变体不匹配。')
 const shell=resolveProjectPageShell(layouts,sceneId,pageId)
 const saved=layouts.pages.find(p=>p.id===pageId)
 const savedVariant=binding.layoutId==='resource-list'?saved?.variants.find(v=>v.id===variant):undefined
 if(binding.layoutId==='resource-list'&&!savedVariant)throw new Error('PAGE_LAYOUT_UNMAPPED: 已保存列表布局变体不存在。')
 const inherited=pageId===sceneId?undefined:layouts.pageBindings?.find(b=>b.pageId===sceneId&&b.sceneId===sceneId&&b.variant===variant)?.overrides
 const sceneLayout=isScenePageLayout(binding.layoutId)?resolveSceneLayout(sceneId,variant,'ready',binding.overrides?.structure??inherited?.structure):null
 return {pageId,sceneId,layoutId:binding.layoutId,variant,source:binding.source,shell,layoutStatus:'available' as const,business:sceneLayout?(sceneLayout.exportName==='ProjectPageLayout'?'host-provided' as const:'local-demo' as const):PAGE_LAYOUT_REGISTRY[binding.layoutId as PageLayoutId].business,...(sceneLayout?{sceneEntry:sceneLayout}:{}),...(savedVariant?{savedList:{pageName:saved!.name,variant:savedVariant}}:{}),props:{layoutId:binding.layoutId,...inherited,...binding.overrides}}
}

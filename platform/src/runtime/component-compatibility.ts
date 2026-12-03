import type {CapturedComponentUsage} from '../data/portable-component-usage'
import {getRuntimeComponent} from './registry'
/** Existing public symbols; approval remains the canonical component ID. */
export const COMPONENT_COMPATIBILITY = [
 {canonicalComponentId:'progress-bar',componentId:'progress',runtimeExport:'DSProgress'},
 {canonicalComponentId:'separator',componentId:'divider',runtimeExport:'DSDivider'},
 {canonicalComponentId:'loading',componentId:'spinner',runtimeExport:'DSSpinner'},
 {canonicalComponentId:'disclosure-group',componentId:'accordion',runtimeExport:'DSAccordion'},
] as const
export interface CompatibilityExport {usage?: CapturedComponentUsage;states?: string[];canonicalComponentId:string;componentId:string;runtimeExport:string;props:Array<{name:string;type:string;required:boolean;description?:string}>}
export function captureComponentCompatibility(canonicalId:string,api:Record<string,unknown[]>):CompatibilityExport[]{
 return COMPONENT_COMPATIBILITY.filter(a=>a.canonicalComponentId===canonicalId).map(a=>({...a,props:api[a.runtimeExport] as CompatibilityExport['props']}))
}
/** Read captured arrays only. Absence in an old snapshot never borrows today's map/API. */
export function capturedCompatibilityExports(components:unknown,approved:readonly {id:string;runtimeExport:string|null}[]):CompatibilityExport[]{
 const rows=(components as {availableComponents?:Array<{id:string;compatibilityExports?:unknown}>})?.availableComponents??[]
 const result:CompatibilityExport[]=[],seen=new Set<string>()
 for(const row of rows){
  if(row.compatibilityExports===undefined)continue
  if(!Array.isArray(row.compatibilityExports))throw Error('兼容导出必须是捕获数组。')
  for(const value of row.compatibilityExports){
   const item=value as CompatibilityExport
   const allowed=COMPONENT_COMPATIBILITY.some(a=>a.canonicalComponentId===row.id&&a.canonicalComponentId===item?.canonicalComponentId&&a.componentId===item.componentId&&a.runtimeExport===item.runtimeExport)
   if(!allowed||!approved.some(a=>a.id===row.id&&a.runtimeExport===getRuntimeComponent(row.id)?.runtimeExport)||seen.has(item.runtimeExport)||!Array.isArray(item.props)||!item.props.length||item.props.some(p=>typeof p.name!=='string'||typeof p.type!=='string'||typeof p.required!=='boolean'))throw Error('兼容导出与本版本批准能力或实际API不一致。')
   seen.add(item.runtimeExport);result.push(item)
  }
 }
 return result
}

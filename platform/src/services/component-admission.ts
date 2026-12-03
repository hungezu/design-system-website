import {getRuntimeComponent} from '../runtime/registry'
import {COMPONENT_COMPATIBILITY} from '../runtime/component-compatibility'
/** Both UI and HTTP admission use this existing canonical registry. */
export function resolveComponentAdmission(id:string){
 const alias=COMPONENT_COMPATIBILITY.find(item=>item.componentId===id)
 const canonicalId=alias?.canonicalComponentId??id,component=getRuntimeComponent(canonicalId)
 return component?{component,canonicalId,...(alias?{alias}: {})}:null
}
export function isCanonicalComponentAdmissionId(value:unknown):value is string{
 return typeof value==='string'&&resolveComponentAdmission(value)?.canonicalId===value
}

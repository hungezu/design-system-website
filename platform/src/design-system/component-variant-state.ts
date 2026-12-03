/** A disabled item is not a disabled collection. Keep this semantic map explicit. */
const disabledItemVariants = new Set(['grid-list:disabled','navigation-tree:disabled','chat-list-view:disabled'])
export function componentDisabledScope(id:string,variant:string):'control'|'item'|'none' {
 if(disabledItemVariants.has(`${id}:${variant}`)||['disabled-item','disabled-option'].includes(variant))return 'item'
 return variant==='disabled'||variant.endsWith('-disabled')?'control':'none'
}
export function enabledComponentVariant(variant:string,fallback:string) {
 if(variant.endsWith('-disabled'))return variant.slice(0,-9)
 return fallback==='disabled'?'default':fallback
}
export function buttonVariantState(variant:string) {
 return {variant:(['secondary','tertiary'].includes(variant)?variant:'primary') as 'primary'|'secondary'|'tertiary',semantic:(variant==='danger'?'danger':'default') as 'default'|'danger'}
}

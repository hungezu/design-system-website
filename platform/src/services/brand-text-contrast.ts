import {contrastRatio} from './theme-colors'
import {resolveTokenExpression} from '../design-system/component-bindings'

/** Expand coverage using the existing alias resolver and 4.5 WCAG function; never alter colors. */
export function brandTextContrastChecks(variables:Record<string,string>){
 const values=Object.fromEntries(Object.entries(variables).map(([k,v])=>[k.replace(/^--/,''),v]))
 // Old frozen versions without this recipe remain byte-independent of the new capability.
 if(!['default','hover','active'].some(state=>`button-brand-ghost-text-${state}` in values))return []
 const resolve=(id:string,fallback?:string)=>resolveTokenExpression(values[id]??(fallback?values[fallback]:'')??'',values)
 const surfaces=[['surface','surface-primary'],['row','bds-table-row-bg','surface-primary'],['row-hover','bds-table-row-hover','surface-subtle'],['row-selected','bds-table-row-selected','brand-secondary']] as const
 return ['default','hover','active'].flatMap(state=>surfaces.map(([surface,id,fallback])=>{
  const foreground=resolve('button-brand-ghost-text-'+state),background=resolve(id,fallback),ratio=contrastRatio(foreground,background)
  return {state,surface,foreground,background,ratio,pass:Number.isFinite(ratio)&&ratio>=4.5}
 }))
}

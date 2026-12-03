import {buttonVariantState} from './component-variant-state'
export interface ButtonDemoOptions {variant?:'primary'|'secondary'|'tertiary';semantic?:'default'|'danger';size?:'sm'|'md'|'lg';loading?:boolean;block?:boolean}
export function buttonDemoProps(variant:string,disabled=false,options:ButtonDemoOptions={}){
 const state=buttonVariantState(variant)
 return {variant:options.variant??state.variant,semantic:options.semantic??state.semantic,size:options.size??'md' as const,loading:options.loading??false,disabled:disabled||!!options.loading,style:options.block?{width:'100%'}:undefined}
}

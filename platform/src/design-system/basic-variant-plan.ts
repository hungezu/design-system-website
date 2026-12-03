import type {NavigationNode,NavigationPlan} from './navigation-variant-plan'
const n=(tag:string,props:Record<string,unknown>={},...children:unknown[]):NavigationNode=>({kind:'node',tag,props,children})
const state=(key:string)=>({kind:'state',key})
const action=(patch:Record<string,unknown>={},argumentKey?:string)=>({kind:'action',patch,argumentKey})
export const BASIC_VARIANT_PLAN_IDS=['grid-list','pagination','typography','scroll-shadow','autocomplete']
export const AUTOCOMPLETE_VARIANTS=['default','selected','disabled','invalid','readonly','no-results']
const variants:Record<string,string[]>={'grid-list':['default','multiple','actions','grid','empty','disabled'],pagination:['default','middle','end','disabled'],typography:['default','copy'],'scroll-shadow':['compact','tall'],autocomplete:AUTOCOMPLETE_VARIANTS}
export function basicVariantPlan(id:string,variant:string,disabled=false):NavigationPlan|undefined {
 if(!BASIC_VARIANT_PLAN_IDS.includes(id))return
 if(!variants[id]?.includes(variant))return
 if(id==='autocomplete'){
  if(!AUTOCOMPLETE_VARIANTS.includes(variant))return
  return {initial:{},view:n('DSAutocomplete',{label:'查找规范条目',options:variant==='no-results'?[]:[{id:'spacing',label:'间距与布局规范'},{id:'focus',label:'键盘焦点与操作规范'},{id:'release',label:'版本交付与取用规范'}],defaultSelectedKey:['selected','readonly'].includes(variant)?'spacing':undefined,defaultInputValue:variant==='no-results'?'不存在的规范条目':undefined,isDisabled:disabled||variant==='disabled',isReadOnly:variant==='readonly',isInvalid:variant==='invalid',errorMessage:variant==='invalid'?'请选择有效的规范条目':undefined})}
 }
 if(id==='grid-list')return {initial:{message:''},view:n('div',{},n('DSGridList',{label:'资源列表',items:variant==='empty'?[]:[{id:'design',label:'设计',description:'设计规范与交付'},{id:'develop',label:'开发',description:'工程实现与验收'},{id:'review',label:'审核',description:'工程实现与验收',disabled:variant==='disabled'}].map(item=>({...item,action:variant==='actions'?n('DSButton',{size:'sm',variant:'tertiary',disabled,onClick:action({message:'查看 '+item.label})},'查看'):undefined})),layout:variant==='grid'?'grid':'stack',selectionMode:variant==='multiple'?'multiple':'single',disabled,emptyMessage:'暂无可用资源'}),n('p',{role:'status'},state('message')))}
 if(id==='pagination')return {initial:{page:variant==='middle'?2:variant==='end'?3:1},view:n('div',{},n('p',{}, {kind:'index',items:['','设计规范','组件文档','验收记录'],key:'page'}),n('DSPagination',{page:state('page'),pageSize:1,pageSizeOptions:[1],total:3,onPageChange:action({},'page'),disabled:disabled||variant==='disabled'}))}
 if(id==='scroll-shadow')return {initial:{},view:n('DSScrollShadow',{style:{maxHeight:variant==='tall'?260:120}},n('p',{},'滚动区域示例'),...Array.from({length:20},(_,index)=>n('p',{},'第 '+(index+1)+' 行')))}
 return {initial:{},view:n('div',{},n('DSTypography',{as:'h3'},'组件排版'),n('DSTypography',{},'使用统一的文字语义。'),n('DSTypography',{tone:'secondary'},'次级说明用于补充上下文。'),n('DSTypography',{copyText:variant==='copy'?'resource-policy-2026':undefined},'resource-policy-2026'))}
}

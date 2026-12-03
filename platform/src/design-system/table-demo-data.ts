export const tableExampleRows=[
 {id:'1',name:'设计规范',type:'规范',owner:'设计团队',status:'使用中'},
 {id:'2',name:'组件文档',type:'文档',owner:'前端团队',status:'使用中'},
 {id:'3',name:'验收记录',type:'记录',owner:'质量团队',status:'待处理'},
]
export type TableExampleRow=(typeof tableExampleRows)[number]
export const tableExampleColumns=[{key:'name',title:'资源名称',width:180},{key:'type',title:'类型',width:90},{key:'owner',title:'负责人',width:110}]
export function tableExampleCase(variant:string,options:{density?:'compact'|'default'|'comfortable';selectable?:boolean}={}) {
 return {grouped:variant.startsWith('grouped-'),fixed:variant==='grouped-fixed'||variant==='grouped-selection',groupedSelectable:variant==='grouped-selection',groupedState:variant==='grouped-empty'?'empty' as const:variant==='grouped-loading'?'loading' as const:'ready' as const,paged:variant==='pagination'||variant==='paged-selection',selectable:variant==='selection'||variant==='paged-selection'||!!options.selectable,sortable:variant==='sorting',loading:variant==='loading',empty:variant==='empty'||variant==='no-results',emptyMessage:variant==='no-results'?'没有符合搜索条件的资源':'暂无资源',density:variant==='compact'?'compact' as const:variant==='comfortable'?'comfortable' as const:options.density??'default',appearance:variant==='secondary'?'secondary' as const:'primary' as const}
}

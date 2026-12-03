import type {CascadeOption} from './primitives/Collections/Additional'
export function cascaderDemoOptions(variant:string):CascadeOption[] {
 if(variant==='empty')return []
 if(variant==='department')return [{value:'product',label:'产品中心',children:[{value:'design',label:'设计组'},{value:'develop',label:'研发组'}]}]
 return [{value:'east',label:variant==='long-label'?'华东地区跨部门协同资料分类与归档管理':'华东',children:[{value:'sh',label:variant==='long-label'?'上海市长期资料归档与共同核验工作组':'上海'},{value:'hz',label:'杭州'}]},{value:'north',label:'华北',children:[{value:'bj',label:'北京'}]},{value:'locked',label:'暂停分配',disabled:true,children:[{value:'archived',label:'已归档'}]}]
}
export const cascaderInitialValue=(variant:string)=>['selected','controlled','disabled','readonly','long-label'].includes(variant)?['east','sh']:[]

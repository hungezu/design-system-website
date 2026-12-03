import {useState} from 'react'
import {DSTreeSelect} from './TreeSelect'
export function TreeSelectDemo({variant='default',disabled=false}:{variant?:string;disabled?:boolean}){
  const [value,setValue]=useState<string[]>(variant==='selected'?['policy']:[])
  return <div style={{inlineSize:'100%',maxInlineSize:360}}><DSTreeSelect label="资源分类" items={variant==='empty'?[]:[{id:'data',label:'数据资源',children:[{id:'policy',label:'政策资料'},{id:'reports',label:'年度报告'},{id:'archived',label:'归档资料',disabled:true}]},{id:'apps',label:'业务应用'}]} value={value} onChange={setValue} multiple={variant==='multiple'} disabled={disabled||variant==='disabled'} invalid={variant==='invalid'} errorMessage="请选择资源分类" defaultExpandedKeys={['data']}/></div>
}

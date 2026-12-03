import {useState} from 'react'
import {DSMultiSelect} from './MultiSelect'

export function MultiSelectExample({variant='default',disabled=false}:{variant?:string;disabled?:boolean}) {
  const [value,setValue]=useState<string[]>(variant==='selected'?['policy','report']:variant==='readonly'||variant==='long-label'?['policy']:[])
  const options=[{value:'policy',label:variant==='long-label'?'需要跨部门协作审核的政策资料与标准实施说明（包含较长中文名称）':'政策资料'},{value:'report',label:'研究报告'},{value:'service',label:'业务服务'},{value:'locked',label:'暂不可分配',disabled:true}]
  return <div style={{inlineSize:'100%',maxInlineSize:360}}><DSMultiSelect label="资料分类" options={variant==='empty'?[]:options}
    value={value} onChange={setValue} disabled={disabled||variant==='disabled'} loading={variant==='loading'} readOnly={variant==='readonly'}
    invalid={variant==='invalid'} errorMessage="请选择至少一个资料分类" description="可搜索并选择多个分类。"/>
    <output aria-live="polite">{value.length?`已选 ${value.length} 项`:'尚未选择'}</output></div>
}

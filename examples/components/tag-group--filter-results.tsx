import { useState } from "react"
import { ProjectTheme, DSTagGroup, DSGridList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [filtered,setFiltered] = useState(true)
  const resources = [{"id":"policy","label":"跨部门年度政策资料与规范核验记录","description":"政策资料 · 更新于今天"},{"id":"report","label":"组件交付检查报告","description":"研究报告 · 等待复核"}]
  const shown = filtered ? resources.filter(item=>item.id==="policy") : resources
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0}}><div style={{display:"flex",flexWrap:"wrap",gap:"var(--spacing-8,8px)"}}><DSButton size="sm" disabled={filtered} onClick={()=>setFiltered(true)}>仅政策资料</DSButton><DSButton size="sm" disabled={!filtered} onClick={()=>setFiltered(false)}>清除筛选</DSButton></div><DSTagGroup label="已选筛选条件" items={filtered?[{id:"policy",label:"类型：政策资料"}]:[]} onRemove={()=>setFiltered(false)}/><p role="status" style={{margin:0}}>匹配 {shown.length} 条资料</p><DSGridList label="筛选结果" items={shown}/></div>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSGridList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("")
  return (
    <ProjectTheme>
      <><DSGridList label="项目资料" items={[{"id":"policy","label":"跨部门年度政策资料与规范核验记录","description":"政策资料 · 更新于今天"},{"id":"report","label":"组件交付检查报告","description":"研究报告 · 等待复核"}].map(item=>({...item,leading:<span aria-hidden="true">文档</span>,action:<DSButton size="sm" variant="tertiary" onClick={()=>setMessage("已查看 "+item.label)}>查看</DSButton>}))}/><p role="status">{message}</p></>
    </ProjectTheme>
  )
}

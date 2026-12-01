import { useState } from "react"
import { ProjectTheme, DSEmpty, DSGridList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [done,setDone] = useState(false)
  return (
    <ProjectTheme>
      <>{done?<DSGridList label="示例资料" items={[{"id":"policy","label":"跨部门年度政策资料与规范核验记录","description":"政策资料 · 更新于今天"},{"id":"report","label":"组件交付检查报告","description":"研究报告 · 等待复核"}]}/>:<DSEmpty title="没有匹配的资料" description="清除当前筛选查看全部资料。" action={<DSButton onClick={()=>setDone(true)}>清除筛选</DSButton>}/>}</>
    </ProjectTheme>
  )
}

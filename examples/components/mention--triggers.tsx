import { useState } from "react"
import { ProjectTheme, DSMention } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [trigger,setTrigger] = useState("")
  return (
    <ProjectTheme>
      <DSMention label="提及对象" options={trigger==="#"?[{id:"approval",label:"审批流程"},{id:"project",label:"项目报告"}]:[{"id":"design","label":"设计团队"},{"id":"product","label":"产品团队"},{"id":"archive","label":"归档账号","disabled":true}]} defaultValue="" placeholder="输入 @ 提及团队或 # 查找资料" triggers={["@","#"]} onQueryChange={query=>setTrigger(query?.trigger??"")} />
    </ProjectTheme>
  )
}

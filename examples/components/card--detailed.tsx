import { useState } from "react"
import { ProjectTheme, DSCard, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"expanded":false})
  return (
    <ProjectTheme>
      <DSCard title={"资源信息"}>{<p>{"组件与规范的集合。"}</p>}{<DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"expanded":!current.expanded}))}>{(model.expanded ? "收起详情" : "查看详情")}</DSButton>}{(model.expanded ? <p>{"当前资源包含组件文档与使用规范。"}</p> : null)}</DSCard>
    </ProjectTheme>
  )
}

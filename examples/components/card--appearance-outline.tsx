import { useState } from "react"
import { ProjectTheme, DSCard, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"expanded":false})
  return (
    <ProjectTheme>
      <DSCard title={"资源信息"} appearance={"outline"} compact={false}>{<p>{"所有结果均来自当前查询，可返回资料目录查看。"}</p>}{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"expanded":!current.expanded}))}>{(model.expanded ? "收起摘要" : "查看摘要")}</DSButton>}{(model.expanded ? <p>{"当前资料已准备就绪。"}</p> : null)}</DSCard>
    </ProjectTheme>
  )
}

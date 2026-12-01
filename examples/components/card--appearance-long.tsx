import { useState } from "react"
import { ProjectTheme, DSCard, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"expanded":false})
  return (
    <ProjectTheme>
      <DSCard title={"资源信息"} appearance={"outline"} compact={false}>{<p>{"跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。"}</p>}{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"expanded":!current.expanded}))}>{(model.expanded ? "收起摘要" : "查看摘要")}</DSButton>}{(model.expanded ? <p>{"当前资料已准备就绪。"}</p> : null)}</DSCard>
    </ProjectTheme>
  )
}

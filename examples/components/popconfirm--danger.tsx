import { useState } from "react"
import { ProjectTheme, DSPopconfirm } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"message":""})
  return (
    <ProjectTheme>
      <div>{<DSPopconfirm label={"删除资源"} tone={"danger"} description={"删除后无法恢复，是否继续？"} onConfirm={() => setModel(current => ({...current,"message":"资源已删除"}))}></DSPopconfirm>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

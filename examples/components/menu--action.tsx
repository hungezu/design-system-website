import { useState } from "react"
import { ProjectTheme, DSMenu } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"selected":"overview"})
  return (
    <ProjectTheme>
      <div style={{"display":"grid","gridTemplateColumns":"minmax(180px,240px) minmax(0,1fr)","gap":"var(--spacing-16)","minWidth":0}}>{<DSMenu label={"资源操作"} mode={"action"} items={[{"id":"copy","label":"复制链接"},{"id":"export","label":"导出资源"},{"id":"archive","label":"归档资源","disabled":true}]} value={model.selected} onAction={(value) => setModel(current => ({...current,"selected":value}))} disabled={false} defaultOpenKeys={[]} accordion={false} collapsible={false} defaultCollapsed={false}></DSMenu>}{<p role={"status"}>{(({"copy":"已触发复制链接示例","export":"已触发导出资源示例"} as Record<string, string>)[model.selected] ?? "")}</p>}</div>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSChainOfThought, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{<DSChainOfThought title={"任务处理记录（示例）"} streaming={!model.done} defaultExpanded={true} steps={[{"id":"read","title":"读取输入","description":"已接收需求摘要与页面范围。","status":"success"},{"id":"check","title":"检查组件约定","description":"核对组件状态、布局与变量。","status":(model.done ? "success" : "running")}]}></DSChainOfThought>}{(model.done ? null : <DSButton size={"sm"} disabled={false} onClick={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))}>{"完成模拟任务"}</DSButton>)}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

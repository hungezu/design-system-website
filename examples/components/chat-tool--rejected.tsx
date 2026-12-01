import { useState } from "react"
import { ProjectTheme, DSChatTool, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false,"toolState":"cancelled" as "running"|"error"|"approval"|"cancelled"|"success","running":false,"succeeded":false})
  return (
    <ProjectTheme>
      <div>{<DSChatTool name={"检索项目规范（示例）"} state={model.toolState} input={{"query":"分页与表格规范","scope":"当前项目"}} output={(model.succeeded ? {"matches":3,"source":"本地演示数据"} : undefined)} error={"读取示例数据失败，实际项目未受影响。"} defaultExpanded={true} onApprove={() => setModel(current => ({...current,"toolState":"running","running":true}))} onReject={() => setModel(current => ({...current,"toolState":"cancelled","running":false}))}></DSChatTool>}{(model.running ? <DSButton size={"sm"} disabled={false} onClick={() => setModel(current => ({...current,"toolState":"success","running":false,"succeeded":true}))}>{"完成演示工具"}</DSButton> : undefined)}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSButton, DSChatAttachment } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{(model.removed ? <DSButton onClick={() => setModel(current => ({...current,"removed":false}))} disabled={false}>{"恢复示例附件"}</DSButton> : <DSChatAttachment name={"设计说明.pdf"} size={824120} type={"application/pdf"} status={(model.done ? "ready" : "error")} progress={48} error={(model.done ? undefined : "网络中断，请重试。")} onRetry={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))}></DSChatAttachment>)}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

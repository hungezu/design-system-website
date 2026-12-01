import { useState } from "react"
import { ProjectTheme, DSButton, DSChatAttachment } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{(model.removed ? <DSButton onClick={() => setModel(current => ({...current,"removed":false}))} disabled={false}>{"恢复示例附件"}</DSButton> : <DSChatAttachment name={"设计说明.pdf"} size={824120} type={"application/pdf"} status={(model.done ? "ready" : "uploading")} progress={48}></DSChatAttachment>)}{(model.done ? null : <DSButton size={"sm"} disabled={false} onClick={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))}>{"完成模拟任务"}</DSButton>)}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

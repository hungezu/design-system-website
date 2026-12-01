import { useState } from "react"
import { ProjectTheme, DSButton, DSChatAttachment } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{(model.removed ? <DSButton onClick={() => setModel(current => ({...current,"removed":false}))} disabled={false}>{"恢复示例附件"}</DSButton> : <DSChatAttachment name={"设计说明.pdf"} size={824120} type={"application/pdf"} status={"ready"} progress={48} onRemove={() => setModel(current => ({...current,"removed":true}))}></DSChatAttachment>)}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

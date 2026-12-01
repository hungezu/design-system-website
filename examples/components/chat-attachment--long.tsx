import { useState } from "react"
import { ProjectTheme, DSButton, DSChatAttachment } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{(model.removed ? <DSButton onClick={() => setModel(current => ({...current,"removed":false}))} disabled={false}>{"恢复示例附件"}</DSButton> : <DSChatAttachment name={"产品设计规范与交付记录_包含长文件名称的示例版本.pdf"} size={824120} type={"application/pdf"} status={"ready"} progress={48}></DSChatAttachment>)}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

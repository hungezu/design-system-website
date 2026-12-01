import { useState } from "react"
import { ProjectTheme, DSButton, DSTag } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"removed":false,"message":""})
  return (
    <ProjectTheme>
      <div>{(model.removed ? <DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"removed":false,"message":""}))}>{"恢复标签"}</DSButton> : <DSTag label={"设计"} disabled={false} onRemove={() => setModel(current => ({...current,"removed":true,"message":"已移除标签"}))}>{"设计"}</DSTag>)}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

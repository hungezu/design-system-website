import { useState } from "react"
import { ProjectTheme, DSButton, DSTag } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"removed":false})
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{(model.removed ? <DSButton disabled={false} onClick={() => setModel(current => ({...current,"removed":false}))}>{"恢复标签"}</DSButton> : <DSTag tone={"info"} appearance={"outline"} disabled={false} label={"处理中"} onRemove={() => setModel(current => ({...current,"removed":true}))}>{"处理中"}</DSTag>)}</div>
    </ProjectTheme>
  )
}

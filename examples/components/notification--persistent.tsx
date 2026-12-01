import { useState } from "react"
import { ProjectTheme, DSButton, DSNotification } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":true})
  return (
    <ProjectTheme>
      <div style={{"display":"grid","justifyItems":"start","gap":"var(--spacing-8,8px)"}}>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true}))}>{"显示通知"}</DSButton>}{<DSNotification open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} duration={0} title={"资料更新通知"} tone={"info"}>{"此通知会保留，直到你将其关闭。可随时返回资料目录查看。"}</DSNotification>}</div>
    </ProjectTheme>
  )
}

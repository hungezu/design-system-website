import { useState } from "react"
import { ProjectTheme, DSButton, DSNotification } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":true})
  return (
    <ProjectTheme>
      <div style={{"display":"grid","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true}))}>{"显示通知"}</DSButton>}{<DSNotification title={"处理中"} tone={"info"} appearance={"soft"} compact={false} open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))}>{"跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。"}</DSNotification>}</div>
    </ProjectTheme>
  )
}

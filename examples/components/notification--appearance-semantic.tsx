import { useState } from "react"
import { ProjectTheme, DSButton, DSNotification } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":true})
  return (
    <ProjectTheme>
      <div style={{"display":"grid","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true}))}>{"显示通知"}</DSButton>}{<DSNotification title={"处理中"} tone={"info"} appearance={"soft"} compact={false} open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSNotification>}{<DSNotification title={"已完成"} tone={"success"} appearance={"soft"} compact={false} open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSNotification>}{<DSNotification title={"待核对"} tone={"warning"} appearance={"soft"} compact={false} open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSNotification>}{<DSNotification title={"处理失败"} tone={"error"} appearance={"soft"} compact={false} open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSNotification>}</div>
    </ProjectTheme>
  )
}

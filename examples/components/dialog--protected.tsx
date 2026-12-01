import { useState } from "react"
import { ProjectTheme, DSButton, DSDialog } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"name":"示例资源","type":"design","done":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true,"done":false}))}>{"查看详情"}</DSButton>}{<DSDialog open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"资源详情"} dismissible={false} closeOnEscape={false} loading={false} description={"查看资源的基础信息。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false,"message":"详情已关闭"}))}>{"完成"}</DSButton>}</div>}>{<p>{"外部点击和 Escape 不关闭此浮层；可通过关闭图标或底部操作离开。"}</p>}</DSDialog>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

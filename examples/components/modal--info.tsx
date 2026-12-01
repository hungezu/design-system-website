import { useState } from "react"
import { ProjectTheme, DSButton, DSModal } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} semantic={"default"} onClick={() => setModel(current => ({...current,"open":true}))}>{"查看说明"}</DSButton>}{<DSModal open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"版本说明"} description={"查看当前组件的使用范围与限制。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} semantic={"default"} onClick={() => setModel(current => ({...current,"open":false,"message":"已关闭说明"}))}>{"知道了"}</DSButton>}</div>}>{<dl>{<dt>{"适用范围"}</dt>}{<dd>{"当前示例"}</dd>}{<dt>{"操作结果"}</dt>}{<dd>{"仅关闭说明，不修改数据"}</dd>}</dl>}</DSModal>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

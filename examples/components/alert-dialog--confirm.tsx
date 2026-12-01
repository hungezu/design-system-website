import { useState } from "react"
import { ProjectTheme, DSButton, DSAlertDialog } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} semantic={"default"} onClick={() => setModel(current => ({...current,"open":true}))}>{"确认操作"}</DSButton>}{<DSAlertDialog open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"确认提交"} description={"提交后将应用当前设置。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} semantic={"default"} onClick={() => setModel(current => ({...current,"open":false,"message":"操作已确认"}))}>{"确认"}</DSButton>}</div>}>{<dl>{<dt>{"适用范围"}</dt>}{<dd>{"当前示例"}</dd>}{<dt>{"操作结果"}</dt>}{<dd>{"保存当前设置"}</dd>}</dl>}</DSAlertDialog>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

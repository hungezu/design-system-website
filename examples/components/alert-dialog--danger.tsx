import { useState } from "react"
import { ProjectTheme, DSButton, DSAlertDialog, DSIcon } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} semantic={"danger"} onClick={() => setModel(current => ({...current,"open":true}))}>{"删除资源"}</DSButton>}{<DSAlertDialog open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"确认删除资源"} description={"此操作不可撤销，请确认后继续。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} semantic={"danger"} onClick={() => setModel(current => ({...current,"open":false,"message":"资源已删除"}))}>{"删除"}</DSButton>}</div>}>{<div>{<DSIcon name={"warning"} weight={"filled"} size={"sm"} decorative={true}></DSIcon>}{"删除后相关引用将无法继续使用。"}</div>}</DSAlertDialog>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

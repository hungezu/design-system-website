import { useState } from "react"
import { ProjectTheme, DSButton, DSDrawer, DSInput, DSSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"name":"示例资源","type":"design","done":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true,"done":false}))}>{"编辑资源"}</DSButton>}{<DSDrawer open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"编辑资源"} dismissible={true} closeOnEscape={true} loading={false} description={"修改资源名称后保存。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} disabled={false} onClick={() => setModel(current => ({...current,"open":false,"message":"资源已保存"}))}>{"保存"}</DSButton>}</div>}>{<div style={{"display":"grid","gap":"var(--spacing-12)"}}>{<DSInput label={"资源名称"} value={model.name} onChange={(value) => setModel(current => ({...current,"name":value}))}></DSInput>}{<DSSelect label={"资源类型"} value={model.type} onChange={(value) => setModel(current => ({...current,"type":value}))} options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}></DSSelect>}</div>}</DSDrawer>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

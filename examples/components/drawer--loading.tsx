import { useState } from "react"
import { ProjectTheme, DSButton, DSDrawer, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"open":false,"name":"示例资源","type":"design","done":false,"message":""})
  return (
    <ProjectTheme>
      <div>{<DSButton disabled={false} onClick={() => setModel(current => ({...current,"open":true,"done":false}))}>{"查看详情"}</DSButton>}{<DSDrawer open={model.open} onOpenChange={(value) => setModel(current => ({...current,"open":value}))} title={"资源详情"} dismissible={true} closeOnEscape={true} loading={!model.done} description={"查看资源的基础信息。"} footer={<div style={{"display":"flex","gap":"var(--spacing-8)","justifyContent":"flex-end"}}>{<DSButton variant={"secondary"} disabled={!model.done} onClick={() => setModel(current => ({...current,"open":false}))}>{"取消"}</DSButton>}{<DSButton variant={"primary"} disabled={!model.done} onClick={() => setModel(current => ({...current,"open":false,"message":"详情已关闭"}))}>{"完成"}</DSButton>}</div>}>{(model.done ? <dl>{<dt>{"资源名称"}</dt>}{<dd>{"示例资源"}</dd>}{<dt>{"资源类型"}</dt>}{<dd>{"组件规范"}</dd>}{<dt>{"更新时间"}</dt>}{<dd>{"今天"}</dd>}</dl> : <div>{<DSLoading label={"正在读取资源"}></DSLoading>}{<DSButton variant={"secondary"} onClick={() => setModel(current => ({...current,"done":true}))}>{"结束加载演示"}</DSButton>}</div>)}</DSDrawer>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

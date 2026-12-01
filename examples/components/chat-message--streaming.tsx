import { useState } from "react"
import { ProjectTheme, DSChatMessage, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{<DSChatMessage role={"assistant"} name={"设计助手"} content={"可以先从主要操作、信息层级和状态反馈三个方面检查这个页面。"} status={(model.done ? "ready" : "streaming")} error={"示例请求中断，已有内容保留。"} onRetry={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))}></DSChatMessage>}{(model.done ? null : <DSButton size={"sm"} disabled={false} onClick={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))}>{"完成模拟任务"}</DSButton>)}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

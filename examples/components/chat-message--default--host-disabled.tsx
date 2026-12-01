import { useState } from "react"
import { ProjectTheme, DSChatMessage, DSChatMessageActions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{<DSChatMessage role={"assistant"} name={"设计助手"} content={"可以先从主要操作、信息层级和状态反馈三个方面检查这个页面。"} status={"ready"} error={"示例请求中断，已有内容保留。"} onRetry={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))} actions={<DSChatMessageActions text={"可以先从主要操作、信息层级和状态反馈三个方面检查这个页面。"}></DSChatMessageActions>}></DSChatMessage>}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

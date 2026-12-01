import { useState } from "react"
import { ProjectTheme, DSChatMessageActions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false,"feedback":null as "positive"|"negative"|null})
  return (
    <ProjectTheme>
      <div>{<DSChatMessageActions text={"这是一段用于复制的示例回复。"} onRetry={() => setModel(current => ({...current,"message":"已重新生成示例回复。"}))} feedback={model.feedback} onFeedback={(value) => setModel(current => ({...current,"feedback":value}))} disabled={false}></DSChatMessageActions>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSChatMessageActions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"done":false,"message":"","removed":false,"feedback":null as "positive"|"negative"|null}
  return (
    <ProjectTheme>
      <div>{<DSChatMessageActions text={"这是一段用于复制的示例回复。"} feedback={model.feedback} disabled={false}></DSChatMessageActions>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

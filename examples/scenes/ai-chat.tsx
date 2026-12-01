import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { AIChatWorkflow } from "./src/examples/AIChatWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-ai-chat" aria-label="对话助手">
        <AIChatWorkflow variant="error" />
      </main>
    </ProjectTheme>
  )
}

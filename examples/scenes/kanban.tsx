import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { KanbanWorkflow } from "./src/examples/KanbanWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-kanban" aria-label="任务看板">
        <KanbanWorkflow variant="basic" />
      </main>
    </ProjectTheme>
  )
}

import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { ResourceWorkflow } from "./src/examples/ResourceWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-form" aria-label="资源编辑">
        <ResourceWorkflow initialView="edit" scenario="ready" grouped />
      </main>
    </ProjectTheme>
  )
}

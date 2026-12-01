import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { ResourceWorkflow } from "./src/examples/ResourceWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-list" aria-label="资源列表">
        <ResourceWorkflow initialView="list" scenario="ready" />
      </main>
    </ProjectTheme>
  )
}

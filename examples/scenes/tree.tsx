import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { TreeResourceWorkflow } from "./src/examples/TreeResourceWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-tree" aria-label="分类资源">
        <TreeResourceWorkflow scenario="ready" />
      </main>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSBarChart } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { DashboardWorkflow } from "./src/examples/DashboardWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-dashboard" aria-label="数据看板">
        <DashboardWorkflow variant="basic" chartAdapters={{ Bar: DSBarChart }} />
      </main>
    </ProjectTheme>
  )
}

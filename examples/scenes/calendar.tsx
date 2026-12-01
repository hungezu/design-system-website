import { ProjectTheme } from "@design-workspace/scene-generation-sample"
import "@design-workspace/scene-generation-sample/style.css"
import { CalendarScheduleWorkflow } from "./src/examples/CalendarScheduleWorkflow"
import "./src/examples/scene-workspace.css"

export default function Scene() {
  return (
    <ProjectTheme>
      <main className="scene-workspace a3-preview" data-scene="template-calendar" aria-label="日历排期">
        <CalendarScheduleWorkflow variant="basic" />
      </main>
    </ProjectTheme>
  )
}

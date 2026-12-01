import { ProjectTheme, DSRadarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadarChart state="loading" />
    </ProjectTheme>
  )
}

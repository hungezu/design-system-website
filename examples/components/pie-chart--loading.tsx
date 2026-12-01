import { ProjectTheme, DSPieChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSPieChart state="loading" />
    </ProjectTheme>
  )
}

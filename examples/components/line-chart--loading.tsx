import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLineChart interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} state="loading" />
    </ProjectTheme>
  )
}

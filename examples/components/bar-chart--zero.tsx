import { ProjectTheme, DSBarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBarChart data={[{"label":"一月","primary":0,"secondary":0},{"label":"二月","primary":0,"secondary":0},{"label":"三月","primary":0,"secondary":0},{"label":"四月","primary":0,"secondary":0},{"label":"五月","primary":0,"secondary":0}]} title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

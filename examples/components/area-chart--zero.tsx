import { ProjectTheme, DSAreaChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAreaChart data={[{"label":"一月","primary":0,"secondary":0,"fill":"var(--chart-1)"},{"label":"二月","primary":0,"secondary":0,"fill":"var(--chart-2)"},{"label":"三月","primary":0,"secondary":0,"fill":"var(--chart-3)"},{"label":"四月","primary":0,"secondary":0,"fill":"var(--chart-4)"},{"label":"五月","primary":0,"secondary":0,"fill":"var(--chart-5)"}]} title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLineChart data={[{"label":"一月","primary":186,"secondary":80,"fill":"var(--chart-1)"},{"label":"二月","primary":null,"secondary":200,"fill":"var(--chart-2)"},{"label":"三月","primary":237,"secondary":120,"fill":"var(--chart-3)"},{"label":"四月","primary":73,"secondary":null,"fill":"var(--chart-4)"},{"label":"五月","primary":209,"secondary":130,"fill":"var(--chart-5)"}]} interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

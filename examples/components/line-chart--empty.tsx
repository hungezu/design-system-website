import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLineChart data={[]} interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} state="empty" title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

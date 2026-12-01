import { ProjectTheme, DSPieChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSPieChart data={[]} state="empty" title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

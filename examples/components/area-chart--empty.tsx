import { ProjectTheme, DSAreaChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAreaChart data={[]} state="empty" title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

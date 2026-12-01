import { ProjectTheme, DSRadarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadarChart data={[]} state="empty" title="演示评分（统一0–100尺度）" unit="分" />
    </ProjectTheme>
  )
}

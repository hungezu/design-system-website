import { ProjectTheme, DSRadarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadarChart data={[{"label":"可读性","primary":0,"secondary":0},{"label":"一致性","primary":0,"secondary":0},{"label":"可达性","primary":0,"secondary":0},{"label":"完整度","primary":0,"secondary":0},{"label":"可维护性","primary":0,"secondary":0}]} title="演示评分（统一0–100尺度）" unit="分" />
    </ProjectTheme>
  )
}

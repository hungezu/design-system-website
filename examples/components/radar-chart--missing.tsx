import { ProjectTheme, DSRadarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadarChart data={[{"label":"可读性","primary":80,"secondary":65},{"label":"一致性","primary":null,"secondary":82},{"label":"可达性","primary":90,"secondary":70},{"label":"完整度","primary":85,"secondary":null},{"label":"可维护性","primary":78,"secondary":88}]} title="演示评分（统一0–100尺度）" unit="分" />
    </ProjectTheme>
  )
}

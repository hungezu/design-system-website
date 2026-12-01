import { ProjectTheme, DSSparklineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSparklineChart
        title={"每日归档量"}
        unit={"份"}
        state={"loading"}
        data={[{"label":"11月1日","value":12},{"label":"11月2日","value":14},{"label":"11月3日","value":9},{"label":"11月4日","value":16},{"label":"11月5日","value":14},{"label":"11月6日","value":19},{"label":"11月7日","value":23}]}
      />
    </ProjectTheme>
  )
}

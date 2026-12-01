import { ProjectTheme, DSSparklineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSparklineChart
        title={"每日归档量"}
        unit={"份"}
        state={"ready"}
        data={[{"label":"11月1日","value":12},{"label":"11月2日","value":Number.NaN}]}
      />
    </ProjectTheme>
  )
}

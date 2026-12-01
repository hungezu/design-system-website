import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLineChart data={[{"label":"第1周","primary":18,"secondary":4},{"label":"第2周","primary":24,"secondary":2},{"label":"第3周","primary":21,"secondary":0}]} seriesLabels={{"primary":"通过","secondary":"待补充"}} interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} title="周度资料核验结果（合成示例）" unit="条" />
    </ProjectTheme>
  )
}

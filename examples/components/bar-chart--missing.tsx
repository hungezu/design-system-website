import { ProjectTheme, DSBarChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBarChart data={[{"label":"一月","primary":186,"secondary":80},{"label":"二月","primary":null,"secondary":200},{"label":"三月","primary":237,"secondary":120},{"label":"四月","primary":73,"secondary":null},{"label":"五月","primary":209,"secondary":130}]} title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

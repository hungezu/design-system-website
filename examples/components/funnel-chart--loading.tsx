import { ProjectTheme, DSFunnelChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSFunnelChart
        title={"资料处理阶段"}
        state={"loading"}
        unit={"条"}
        data={[{"label":"接收","value":120},{"label":"核验","value":92},{"label":"归档","value":67},{"label":"待补充","value":0}]}
      />
    </ProjectTheme>
  )
}

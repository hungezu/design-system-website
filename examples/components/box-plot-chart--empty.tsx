import { ProjectTheme, DSBoxPlotChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBoxPlotChart
        title={"任务响应耗时分布"}
        unit={"毫秒"}
        state={"ready"}
        data={[]}
      />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSBoxPlotChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBoxPlotChart
        title={"任务响应耗时分布"}
        unit={"毫秒"}
        state={"ready"}
        data={[{"label":"资料归档","min":0,"q1":0,"median":0,"q3":0,"max":0},{"label":"规范查询","min":12,"q1":20,"median":28,"q3":38,"max":56},{"label":"数据同步","min":22,"q1":32,"median":46,"q3":60,"max":82}]}
      />
    </ProjectTheme>
  )
}

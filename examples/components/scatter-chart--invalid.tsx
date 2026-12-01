import { ProjectTheme, DSScatterChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSScatterChart
        title={"资源处理分布"}
        state={"ready"}
        xLabel={"耗时（分钟）"}
        yLabel={"处理量（条）"}
        sizeLabel={"参与人数"}
        data={[{"id":"bad","label":"异常记录","x":Number.NaN,"y":1}]}
      />
    </ProjectTheme>
  )
}

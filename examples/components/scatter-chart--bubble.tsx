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
        data={[{"id":"a","label":"内容运营","x":12,"y":35,"size":6},{"id":"b","label":"研发团队","x":24,"y":60,"size":14},{"id":"c","label":"服务团队","x":6,"y":18,"size":0}]}
      />
    </ProjectTheme>
  )
}

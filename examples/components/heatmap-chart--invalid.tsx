import { ProjectTheme, DSHeatmapChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSHeatmapChart
        title={"资源处理强度"}
        state={"ready"}
        unit={"条"}
        xLabels={["周一","周二","周三"]}
        yLabels={["资料","应用"]}
        data={[{"x":"周一","y":"资料","value":Number.POSITIVE_INFINITY},{"x":"周二","y":"资料","value":0},{"x":"周三","y":"资料","value":null},{"x":"周一","y":"应用","value":8},{"x":"周二","y":"应用","value":24},{"x":"周三","y":"应用","value":5}]}
      />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSWaterfallChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSWaterfallChart
        title={"资源数量贡献"}
        state={"ready"}
        unit={"条"}
        data={[{"label":"期初：跨部门年度资源协作核验与处理记录","kind":"total","value":80},{"label":"新增：跨部门年度资源协作核验与处理记录","value":36},{"label":"移出：跨部门年度资源协作核验与处理记录","value":-24},{"label":"无变化：跨部门年度资源协作核验与处理记录","value":0},{"label":"期末：跨部门年度资源协作核验与处理记录","kind":"total"}]}
      />
    </ProjectTheme>
  )
}

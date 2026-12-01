import { ProjectTheme, DSFunnelChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSFunnelChart
        title={"资料处理阶段"}
        state={"ready"}
        unit={"条"}
        data={[{"label":"接收：跨部门年度资源协作核验与处理记录","value":120},{"label":"核验：跨部门年度资源协作核验与处理记录","value":92},{"label":"归档：跨部门年度资源协作核验与处理记录","value":67},{"label":"待补充：跨部门年度资源协作核验与处理记录","value":0}]}
      />
    </ProjectTheme>
  )
}

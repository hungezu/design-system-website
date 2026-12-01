import { ProjectTheme, DSTreemapChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTreemapChart
        title={"资源存储构成"}
        unit={"GB"}
        state={"loading"}
        data={[{"label":"资料归档","value":46},{"label":"组件文档","value":28},{"label":"访问日志","value":18},{"label":"任务索引","value":8}]}
      />
    </ProjectTheme>
  )
}

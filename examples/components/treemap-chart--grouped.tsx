import { ProjectTheme, DSTreemapChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTreemapChart
        title={"资源存储构成"}
        unit={"GB"}
        state={"ready"}
        data={[{"group":"发布资料","label":"资料归档","value":46},{"group":"发布资料","label":"组件文档","value":28},{"group":"运行资料","label":"访问日志","value":18},{"group":"运行资料","label":"任务索引","value":8}]}
      />
    </ProjectTheme>
  )
}

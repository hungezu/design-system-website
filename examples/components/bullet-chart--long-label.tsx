import { ProjectTheme, DSBulletChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBulletChart
        title={"计划完成情况"}
        unit={"项"}
        state={"ready"}
        min={0}
        max={100}
        thresholds={[50,80]}
        data={[{"label":"跨部门资源协作与发布审批流程中的归档审核任务","value":76,"target":85},{"label":"规范入库","value":54,"target":72}]}
      />
    </ProjectTheme>
  )
}

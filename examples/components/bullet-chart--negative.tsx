import { ProjectTheme, DSBulletChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBulletChart
        title={"计划完成情况"}
        unit={"项"}
        state={"ready"}
        min={-30}
        max={100}
        thresholds={[50,80]}
        data={[{"label":"资料归档","value":-14,"target":10},{"label":"规范入库","value":54,"target":72}]}
      />
    </ProjectTheme>
  )
}

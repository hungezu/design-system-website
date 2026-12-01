import { ProjectTheme, DSTreemapChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTreemapChart
        title={"资源存储构成"}
        unit={"GB"}
        state={"ready"}
        data={[]}
      />
    </ProjectTheme>
  )
}

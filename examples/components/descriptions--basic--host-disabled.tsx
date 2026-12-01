import { ProjectTheme, DSDescriptions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDescriptions label={"项目信息"} items={[{"label":"项目","value":"演示项目"},{"label":"状态","value":"草稿"}]}/>
    </ProjectTheme>
  )
}

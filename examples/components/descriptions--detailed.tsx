import { ProjectTheme, DSDescriptions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDescriptions label={"项目信息"} items={[{"label":"项目","value":"演示项目"},{"label":"状态","value":"草稿"},{"label":"负责人","value":"设计团队"},{"label":"更新时间","value":"今天"}]}/>
    </ProjectTheme>
  )
}

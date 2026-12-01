import { ProjectTheme, DSMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMessage title={"操作说明"} tone={"info"} compact={false}>系统将在保存后应用当前配置。</DSMessage>
    </ProjectTheme>
  )
}

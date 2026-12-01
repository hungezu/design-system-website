import { ProjectTheme, DSMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMessage title={"操作失败"} tone={"error"} compact={false}>请检查输入后重试。</DSMessage>
    </ProjectTheme>
  )
}

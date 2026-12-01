import { ProjectTheme, DSMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMessage title={"需要注意"} tone={"warning"} compact={false}>部分内容需要确认。</DSMessage>
    </ProjectTheme>
  )
}

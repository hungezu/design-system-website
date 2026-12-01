import { ProjectTheme, DSMarkdown } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMarkdown streaming={false} content={"普通文本仍会显示。\n\n<script>alert(\"不会执行\")</script>\n\n[无效链接](javascript:alert(1))"}></DSMarkdown>
    </ProjectTheme>
  )
}

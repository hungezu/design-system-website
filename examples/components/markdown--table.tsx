import { ProjectTheme, DSMarkdown } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMarkdown streaming={false} content={"| 检查项 | 状态 |\n| --- | --- |\n| 字号 | 已确认 |\n| 分页 | 已确认 |"}></DSMarkdown>
    </ProjectTheme>
  )
}

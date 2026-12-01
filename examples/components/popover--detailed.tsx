import { ProjectTheme, DSPopover } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSPopover label={"展开详情"}>{"这里包含资源来源、更新时间和使用建议。"}</DSPopover>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSPopover } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSPopover label={"展开详情"}>{"这是详情内容。"}</DSPopover>
    </ProjectTheme>
  )
}

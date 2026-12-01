import { ProjectTheme, DSTooltip } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTooltip label={"下方提示内容"} placement={"bottom"} offset={8} shouldFlip={false}>{"悬停或聚焦"}</DSTooltip>
    </ProjectTheme>
  )
}

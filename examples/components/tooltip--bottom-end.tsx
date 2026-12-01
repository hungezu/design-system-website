import { ProjectTheme, DSTooltip } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTooltip label={"右下提示内容"} placement={"bottom end"} offset={8} shouldFlip={false}>{"悬停或聚焦"}</DSTooltip>
    </ProjectTheme>
  )
}

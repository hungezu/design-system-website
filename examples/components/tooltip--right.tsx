import { ProjectTheme, DSTooltip } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTooltip label={"右侧提示内容"} placement={"right"} offset={8} shouldFlip={false}>{"悬停或聚焦"}</DSTooltip>
    </ProjectTheme>
  )
}

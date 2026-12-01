import { ProjectTheme, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBadge tone={"info"}>{"信息"}</DSBadge>
    </ProjectTheme>
  )
}

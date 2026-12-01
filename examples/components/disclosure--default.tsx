import { ProjectTheme, DSDisclosure } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDisclosure title={"展开说明"} disabled={false}>{"这是说明内容。"}</DSDisclosure>
    </ProjectTheme>
  )
}

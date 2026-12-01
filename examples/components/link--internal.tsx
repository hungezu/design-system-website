import { ProjectTheme, DSLink } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLink href={"/quick-start"} isDisabled={false}>{"快速开始"}</DSLink>
    </ProjectTheme>
  )
}

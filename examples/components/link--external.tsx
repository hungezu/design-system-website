import { ProjectTheme, DSLink } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLink href={"https://react-spectrum.adobe.com/react-aria/"} target={"_blank"} isDisabled={false}>{"快速开始（外部）"}</DSLink>
    </ProjectTheme>
  )
}

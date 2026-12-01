import { ProjectTheme, DSToolbar, DSToggleButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSToolbar aria-label={"格式"}>{<DSToggleButton isDisabled={true}>{"强调"}</DSToggleButton>}{<DSToggleButton isDisabled={true}>{"下划线"}</DSToggleButton>}</DSToolbar>
    </ProjectTheme>
  )
}

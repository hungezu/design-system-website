import { ProjectTheme, DSToolbar, DSToggleButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSToolbar aria-label={"对齐"}>{<DSToggleButton isDisabled={false}>{"左对齐"}</DSToggleButton>}{<DSToggleButton isDisabled={false}>{"居中"}</DSToggleButton>}{<DSToggleButton isDisabled={false}>{"右对齐"}</DSToggleButton>}</DSToolbar>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSToggleButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSToggleButton defaultSelected={false} isDisabled={false}>切换强调</DSToggleButton>
    </ProjectTheme>
  )
}

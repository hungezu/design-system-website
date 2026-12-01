import { ProjectTheme, DSColorField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorField label={"颜色值"} defaultValue={"#165DFF"} isDisabled={false} />
    </ProjectTheme>
  )
}

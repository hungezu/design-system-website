import { ProjectTheme, DSColorPicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorPicker label={"选择颜色"} defaultValue={"#165DFF"} isDisabled={false} />
    </ProjectTheme>
  )
}

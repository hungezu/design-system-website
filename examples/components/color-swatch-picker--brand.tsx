import { ProjectTheme, DSColorSwatchPicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorSwatchPicker aria-label={"选择颜色"} colors={["#165DFF","#00875A","#5B3CC4"]} isDisabled={false} />
    </ProjectTheme>
  )
}

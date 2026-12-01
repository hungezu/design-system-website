import { ProjectTheme, DSColorSwatchPicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorSwatchPicker aria-label={"选择颜色"} colors={["#00B42A","#FF7D00","#C62835"]} isDisabled={false} />
    </ProjectTheme>
  )
}

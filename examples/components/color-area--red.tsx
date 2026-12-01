import { ProjectTheme, DSColorArea } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorArea aria-label={"颜色区域"} defaultValue={"#C62835"} colorSpace={"hsb"} xChannel={"saturation"} yChannel={"brightness"} isDisabled={false} />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSColorArea } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorArea aria-label={"颜色区域"} defaultValue={"#00875A"} colorSpace={"hsb"} xChannel={"saturation"} yChannel={"brightness"} isDisabled={false} />
    </ProjectTheme>
  )
}

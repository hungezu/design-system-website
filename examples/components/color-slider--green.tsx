import { ProjectTheme, DSColorSlider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSColorSlider label={"色相"} channel={"hue"} defaultValue={"hsl(160, 100%, 26%)"} isDisabled={false} />
    </ProjectTheme>
  )
}

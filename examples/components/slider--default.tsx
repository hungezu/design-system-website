import { ProjectTheme, DSSlider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSlider label={"密度"} defaultValue={40} isDisabled={false} />
    </ProjectTheme>
  )
}

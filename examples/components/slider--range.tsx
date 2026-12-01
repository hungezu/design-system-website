import { ProjectTheme, DSSlider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSlider label={"价格范围"} defaultValue={[25,75]} isDisabled={false} />
    </ProjectTheme>
  )
}

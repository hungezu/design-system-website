import { ProjectTheme, DSImagePreview } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSImagePreview src={"data:image/png;base64,AA=="} aspect={"landscape"} alt={"横向品牌标识预览"}/>
    </ProjectTheme>
  )
}

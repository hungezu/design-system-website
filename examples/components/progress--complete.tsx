import { ProjectTheme, DSProgress } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSProgress label={"进度"} isIndeterminate={false} value={100}/>
    </ProjectTheme>
  )
}

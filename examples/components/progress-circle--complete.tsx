import { ProjectTheme, DSProgressCircle } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSProgressCircle label={"进度"} value={100}/>
    </ProjectTheme>
  )
}

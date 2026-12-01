import { ProjectTheme, DSProgressBar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSProgressBar label={"导入进度"} isIndeterminate={false} value={100}/>
    </ProjectTheme>
  )
}

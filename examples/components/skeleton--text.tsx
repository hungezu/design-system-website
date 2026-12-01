import { ProjectTheme, DSSkeleton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSkeleton style={{"width":280,"height":18,"minHeight":0}}/>
    </ProjectTheme>
  )
}

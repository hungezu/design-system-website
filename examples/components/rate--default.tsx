import { ProjectTheme, DSRate } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRate label={"体验评分"} defaultValue={4} disabled={false} readOnly={false}/>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSSeparator } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexDirection":"column","gap":"var(--spacing-12)"}}>{<span>{"上方内容"}</span>}{<DSSeparator orientation={"horizontal"}></DSSeparator>}{<span>{"下方内容"}</span>}</div>
    </ProjectTheme>
  )
}

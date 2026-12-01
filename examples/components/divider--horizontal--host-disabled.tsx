import { ProjectTheme, DSDivider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexDirection":"column","gap":"var(--spacing-12)"}}>{<span>{"上方内容"}</span>}{<DSDivider orientation={"horizontal"}></DSDivider>}{<span>{"下方内容"}</span>}</div>
    </ProjectTheme>
  )
}

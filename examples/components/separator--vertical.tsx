import { ProjectTheme, DSSeparator } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexDirection":"row","alignItems":"stretch","gap":"var(--spacing-12)","minHeight":96}}>{<span>{"左侧内容"}</span>}{<DSSeparator orientation={"vertical"}></DSSeparator>}{<span>{"右侧内容"}</span>}</div>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSDivider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexDirection":"row","alignItems":"stretch","gap":"var(--spacing-12)","minHeight":96}}>{<span>{"左侧内容"}</span>}{<DSDivider orientation={"vertical"}></DSDivider>}{<span>{"右侧内容"}</span>}</div>
    </ProjectTheme>
  )
}

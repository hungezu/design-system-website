import { ProjectTheme, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSBadge tone={"info"} appearance={"outline"}>{"处理中"}</DSBadge>}</div>
    </ProjectTheme>
  )
}

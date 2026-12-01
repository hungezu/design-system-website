import { ProjectTheme, DSTag } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSTag tone={"info"} appearance={"outline"} disabled={false} label={"处理中"}>{"处理中"}</DSTag>}</div>
    </ProjectTheme>
  )
}

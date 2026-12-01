import { ProjectTheme, DSTextShimmer } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTextShimmer active={true}>{"正在整理内容…"}</DSTextShimmer>
    </ProjectTheme>
  )
}

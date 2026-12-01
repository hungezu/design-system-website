import { ProjectTheme, DSSurface } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSurface appearance={"subtle"} compact={false}>内容表面</DSSurface>
    </ProjectTheme>
  )
}

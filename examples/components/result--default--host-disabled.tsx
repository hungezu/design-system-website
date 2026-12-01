import { ProjectTheme, DSResult } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <><DSResult status="success" title="资料已归档" description="本次归档包含 3 份规范文档。" /></>
    </ProjectTheme>
  )
}

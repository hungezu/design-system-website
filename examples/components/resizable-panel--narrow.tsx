import { ProjectTheme, DSResizablePanel } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSResizablePanel min={180} max={480}>{"调整宽度查看内容"}</DSResizablePanel>
    </ProjectTheme>
  )
}

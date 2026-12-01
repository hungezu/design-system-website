import { ProjectTheme, DSTree } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTree label={"资源树"} selectionMode={"multiple"} items={[{"id":"a","label":"设计规范","children":[{"id":"a1","label":"颜色"},{"id":"a2","label":"字体"}]}]}></DSTree>
    </ProjectTheme>
  )
}

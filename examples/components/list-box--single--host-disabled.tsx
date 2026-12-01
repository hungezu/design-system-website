import { ProjectTheme, DSListBox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSListBox label={"资源"} items={[{"id":"design","label":"设计","disabled":true},{"id":"develop","label":"开发","disabled":true},{"id":"review","label":"审核","disabled":true}]} selectionMode={"single"}></DSListBox>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSListBox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSListBox label={"资源"} items={[{"id":"design","label":"设计"},{"id":"develop","label":"开发"},{"id":"review","label":"审核","disabled":true}]} selectionMode={"multiple"}></DSListBox>
    </ProjectTheme>
  )
}

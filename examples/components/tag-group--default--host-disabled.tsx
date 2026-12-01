import { ProjectTheme, DSTagGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTagGroup label={"标签"} items={[{"id":"design","label":"设计"},{"id":"develop","label":"开发"},{"id":"review","label":"审核"}]}/>
    </ProjectTheme>
  )
}

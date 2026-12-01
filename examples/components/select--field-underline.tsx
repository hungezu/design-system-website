import { ProjectTheme, DSSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSelect
        label="职责"
        appearance="underline"
        size="md"
        placeholder="请选择职责"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
      />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSelect
        label="职责"
        readOnly
        placeholder="请选择"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核"}]}
        defaultValue="design"
        clearable
      />
    </ProjectTheme>
  )
}

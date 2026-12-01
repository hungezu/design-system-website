import { ProjectTheme, DSRadio } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadio
        label="职责"
        appearance="button-outline"
        size="md"
        invalid
        orientation="horizontal"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
        errorMessage="请选择职责"
      />
    </ProjectTheme>
  )
}

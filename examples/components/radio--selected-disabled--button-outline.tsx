import { ProjectTheme, DSRadio } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRadio
        label="职责"
        appearance="button-outline"
        size="md"
        disabled
        orientation="horizontal"
        defaultValue="design"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
      />
    </ProjectTheme>
  )
}

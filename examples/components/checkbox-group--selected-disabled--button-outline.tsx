import { ProjectTheme, DSCheckboxGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckboxGroup
        appearance="button-outline"
        size="md"
        disabled
        label="权限"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
        orientation="horizontal"
        defaultValue={["design","develop"]}
      />
    </ProjectTheme>
  )
}

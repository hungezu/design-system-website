import { ProjectTheme, DSAutocomplete } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAutocomplete
        label="搜索职责"
        appearance="underline"
        options={[{"id":"design","label":"设计"},{"id":"develop","label":"开发"},{"id":"review","label":"审核","disabled":true}]}
      />
    </ProjectTheme>
  )
}

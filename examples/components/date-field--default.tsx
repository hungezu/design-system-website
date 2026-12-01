import { ProjectTheme, DSDateField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDateField label={"日期"} isDisabled={false} isReadOnly={false} isInvalid={false} />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSDateRangePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDateRangePicker label={"日期范围"} isDisabled isReadOnly={false} isInvalid={false} />
    </ProjectTheme>
  )
}

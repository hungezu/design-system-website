import { parseDate } from '@internationalized/date'
import { ProjectTheme, DSDatePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDatePicker label={"日期"} isDisabled={false} isReadOnly={false} isInvalid={false} defaultValue={parseDate("2026-09-19")} minValue={parseDate("2026-09-01")} maxValue={parseDate("2026-09-30")} />
    </ProjectTheme>
  )
}

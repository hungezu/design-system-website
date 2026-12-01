import { parseDate } from '@internationalized/date'
import { ProjectTheme, DSDateRangePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDateRangePicker label={"日期范围"} isDisabled={false} isReadOnly={false} isInvalid={false} defaultValue={{start:parseDate("2026-09-19"),end:parseDate("2026-09-22")}} minValue={parseDate("2026-09-01")} maxValue={parseDate("2026-09-30")} />
    </ProjectTheme>
  )
}

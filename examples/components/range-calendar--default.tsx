import { parseDate } from '@internationalized/date'
import { ProjectTheme, DSRangeCalendar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRangeCalendar aria-label={"日期范围"} isDisabled={false} defaultValue={{start:parseDate("2026-09-19"),end:parseDate("2026-09-22")}} defaultFocusedValue={parseDate("2026-09-19")} />
    </ProjectTheme>
  )
}

import { parseDate } from '@internationalized/date'
import { ProjectTheme, DSCalendar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCalendar aria-label={"日历"} isDisabled={false} defaultValue={parseDate("2026-09-19")} defaultFocusedValue={parseDate("2026-09-19")} minValue={parseDate("2026-09-01")} maxValue={parseDate("2026-09-30")} />
    </ProjectTheme>
  )
}

import { parseDate } from '@internationalized/date'
import { ProjectTheme, DSRangeCalendar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRangeCalendar aria-label={"日期范围"} isDisabled={false} defaultFocusedValue={parseDate("2026-09-19")} isDateUnavailable={(date) => date.day === 20} />
    </ProjectTheme>
  )
}

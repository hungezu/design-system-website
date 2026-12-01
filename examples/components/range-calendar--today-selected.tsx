import { today, getLocalTimeZone } from "@internationalized/date"
import { ProjectTheme, DSRangeCalendar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const date = today(getLocalTimeZone())
  return (
    <ProjectTheme>
      <DSRangeCalendar aria-label="今日日期范围" defaultFocusedValue={date} defaultValue={{start:date,end:date.add({days:3})}}/>
    </ProjectTheme>
  )
}

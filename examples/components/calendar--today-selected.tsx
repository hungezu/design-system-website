import { today, getLocalTimeZone } from "@internationalized/date"
import { ProjectTheme, DSCalendar } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const date = today(getLocalTimeZone())
  return (
    <ProjectTheme>
      <DSCalendar aria-label="今日日历" defaultFocusedValue={date} defaultValue={date}/>
    </ProjectTheme>
  )
}

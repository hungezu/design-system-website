import { useState } from "react"
import { parseDateTime, type DateValue } from "@internationalized/date"
import { ProjectTheme, DSDatePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState<DateValue|null>(()=>parseDateTime("2026-11-26T14:30:21"))
  return (
    <ProjectTheme>
      <><DSDatePicker label="预约日期与时间" value={value} onChange={setValue} granularity="second" hourCycle={24} description="日期与时间共同编辑，精确到秒。"/><output aria-live="polite">{value?.toString()??"尚未选择"}</output></>
    </ProjectTheme>
  )
}

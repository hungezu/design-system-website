import { useState } from "react"
import { parseZonedDateTime, type DateValue } from "@internationalized/date"
import { ProjectTheme, DSDatePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState<DateValue|null>(()=>parseZonedDateTime("2026-11-26T14:30+08:00[Asia/Shanghai]"))
  return (
    <ProjectTheme>
      <><DSDatePicker label="预约时间（上海时区）" value={value} onChange={setValue} granularity="minute" hourCycle={24} description="日期与时间共同保存，并保留 Asia/Shanghai 时区。"/><output aria-live="polite">{value?.toString()??"尚未选择"}</output></>
    </ProjectTheme>
  )
}

import { parseZonedDateTime } from '@internationalized/date'
import { ProjectTheme, DSTimePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTimePicker label={"时间"} isDisabled={false} isReadOnly={false} isInvalid={false} granularity={"minute"} hourCycle={24} description={"可分段输入；面板以 24 小时制选择，确定后提交，取消保留原值。"} defaultValue={parseZonedDateTime("2026-10-29T14:30:00+08:00[Asia/Shanghai]")} />
    </ProjectTheme>
  )
}

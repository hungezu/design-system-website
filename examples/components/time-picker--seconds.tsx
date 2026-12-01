import { parseTime } from '@internationalized/date'
import { ProjectTheme, DSTimePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTimePicker label={"时间"} isDisabled={false} isReadOnly={false} isInvalid={false} granularity={"second"} hourCycle={24} description={"可分段输入；面板以 24 小时制选择，确定后提交，取消保留原值。"} defaultValue={parseTime("14:30:21")} />
    </ProjectTheme>
  )
}

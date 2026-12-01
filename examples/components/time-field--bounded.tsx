import { parseTime } from '@internationalized/date'
import { ProjectTheme, DSTimeField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTimeField label={"时间"} isDisabled={false} isReadOnly={false} isInvalid={false} minValue={parseTime("09:00")} maxValue={parseTime("18:00")} />
    </ProjectTheme>
  )
}

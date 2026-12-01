import { ProjectTheme, DSTimeField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTimeField label={"时间"} isDisabled isReadOnly={false} isInvalid={false} />
    </ProjectTheme>
  )
}

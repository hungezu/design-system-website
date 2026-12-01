import { ProjectTheme, DSDatePicker } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDatePicker label={"日期"} isDisabled={false} isReadOnly={false} isInvalid errorMessage={"请选择有效日期"} />
    </ProjectTheme>
  )
}

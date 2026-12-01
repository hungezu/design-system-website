import { ProjectTheme, DSNumberField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSNumberField label={"数量"} defaultValue={10} minValue={0} maxValue={10} isDisabled={false} isReadOnly={false} isInvalid={false} />
    </ProjectTheme>
  )
}

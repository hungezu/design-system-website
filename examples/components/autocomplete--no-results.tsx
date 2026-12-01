import { ProjectTheme, DSAutocomplete } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAutocomplete label={"查找规范条目"} options={[]} defaultInputValue={"不存在的规范条目"} isDisabled={false} isReadOnly={false} isInvalid={false}></DSAutocomplete>
    </ProjectTheme>
  )
}

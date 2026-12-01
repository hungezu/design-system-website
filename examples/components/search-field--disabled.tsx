import { ProjectTheme, DSSearchField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSearchField label={"搜索资源"} isDisabled isReadOnly={false} isInvalid={false} />
    </ProjectTheme>
  )
}

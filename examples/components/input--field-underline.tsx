import { ProjectTheme, DSInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInput
        label="项目名称"
        appearance="underline"
        size="md"
        placeholder="请输入项目名称"
      />
    </ProjectTheme>
  )
}

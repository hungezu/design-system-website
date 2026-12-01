import { ProjectTheme, DSInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInput
        label="项目名称"
        placeholder="请输入项目名称"
        clearable
        maxLength={8}
        description="最多 8 个字符"
      />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInput
        label="项目名称"
        readOnly
        placeholder="请输入项目名称"
        defaultValue="资源管理平台"
        clearable
      />
    </ProjectTheme>
  )
}

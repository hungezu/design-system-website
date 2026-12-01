import { ProjectTheme, DSTextArea } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTextArea
        label="项目说明"
        placeholder="请输入项目说明"
        maxLength={30}
        description="最多 30 个字符"
      />
    </ProjectTheme>
  )
}

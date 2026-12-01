import { ProjectTheme, DSTextArea } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTextArea
        label="项目说明"
        readOnly
        placeholder="请输入项目说明"
        defaultValue="用于统一项目组件与页面模板的视觉规范。"
      />
    </ProjectTheme>
  )
}

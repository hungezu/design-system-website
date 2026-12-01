import { ProjectTheme, DSTextArea } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTextArea
        label="项目说明"
        invalid
        errorMessage="说明不能少于 10 个字"
        placeholder="请输入项目说明"
      />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSComboBox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSComboBox
        label="搜索职责"
        options={[]}
        defaultInputValue="不存在的职责"
      />
    </ProjectTheme>
  )
}

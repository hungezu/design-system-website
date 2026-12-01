import { ProjectTheme, DSToggleButtonGroup, DSToggleButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSToggleButtonGroup aria-label={"对齐方式"} selectionMode={"multiple"} isDisabled={false}><DSToggleButton id={"a"}>左对齐</DSToggleButton><DSToggleButton id={"b"}>居中</DSToggleButton></DSToggleButtonGroup>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSInheritanceField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInheritanceField label={"页面内边距"} unit={"px"} inheritedFrom={"项目设置"} inheritedValue={16} defaultValue={null} min={0} max={96} readOnly={false}/>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSBreadcrumb } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBreadcrumb items={[{"id":"a","label":"组件","href":"/components"},{"id":"b","label":"当前示例"}]}></DSBreadcrumb>
    </ProjectTheme>
  )
}

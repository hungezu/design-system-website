import { ProjectTheme, DSBreadcrumb } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSBreadcrumb items={[{"id":"a","label":"项目","href":"/projects"},{"id":"b","label":"设计规范","href":"/assets"},{"id":"c","label":"组件","href":"/components"},{"id":"d","label":"当前示例"}]}></DSBreadcrumb>
    </ProjectTheme>
  )
}

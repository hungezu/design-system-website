import { ProjectTheme, DSDisclosureGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDisclosureGroup allowsMultipleExpanded={false} items={[{"id":"a","title":"使用说明","content":"可使用键盘展开和收起。","disabled":false},{"id":"b","title":"设计规则","content":"遵循项目变量绑定。","disabled":false}]}></DSDisclosureGroup>
    </ProjectTheme>
  )
}

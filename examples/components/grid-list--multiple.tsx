import { ProjectTheme, DSGridList } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"message":""}
  return (
    <ProjectTheme>
      <div>{<DSGridList label={"资源列表"} items={[{"id":"design","label":"设计","description":"设计规范与交付"},{"id":"develop","label":"开发","description":"工程实现与验收"},{"id":"review","label":"审核","description":"工程实现与验收","disabled":false}]} layout={"stack"} selectionMode={"multiple"} disabled={false} emptyMessage={"暂无可用资源"}></DSGridList>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

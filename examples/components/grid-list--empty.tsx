import { ProjectTheme, DSGridList } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"message":""}
  return (
    <ProjectTheme>
      <div>{<DSGridList label={"资源列表"} items={[]} layout={"stack"} selectionMode={"single"} disabled={false} emptyMessage={"暂无可用资源"}></DSGridList>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

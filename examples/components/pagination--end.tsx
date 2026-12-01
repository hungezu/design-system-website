import { useState } from "react"
import { ProjectTheme, DSPagination } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"page":3})
  return (
    <ProjectTheme>
      <div>{<p>{(["","设计规范","组件文档","验收记录"][Number(model.page)])}</p>}{<DSPagination page={model.page} pageSize={1} pageSizeOptions={[1]} total={3} onPageChange={(value) => setModel(current => ({...current,"page":value}))} disabled={false}></DSPagination>}</div>
    </ProjectTheme>
  )
}

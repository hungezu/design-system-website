import { useState } from "react"
import { ProjectTheme, DSGridList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"message":""})
  return (
    <ProjectTheme>
      <div>{<DSGridList label={"资源列表"} items={[{"id":"design","label":"设计","description":"设计规范与交付","action":<DSButton size={"sm"} variant={"tertiary"} disabled={false} onClick={() => setModel(current => ({...current,"message":"查看 设计"}))}>{"查看"}</DSButton>},{"id":"develop","label":"开发","description":"工程实现与验收","action":<DSButton size={"sm"} variant={"tertiary"} disabled={false} onClick={() => setModel(current => ({...current,"message":"查看 开发"}))}>{"查看"}</DSButton>},{"id":"review","label":"审核","description":"工程实现与验收","disabled":false,"action":<DSButton size={"sm"} variant={"tertiary"} disabled={false} onClick={() => setModel(current => ({...current,"message":"查看 审核"}))}>{"查看"}</DSButton>}]} layout={"stack"} selectionMode={"single"} disabled={false} emptyMessage={"暂无可用资源"}></DSGridList>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

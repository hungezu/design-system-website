import { useState } from "react"
import { ProjectTheme, DSTagGroup, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const initial = [{"id":"design","label":"设计"},{"id":"develop","label":"开发"},{"id":"review","label":"审核"}]
  const [items,setItems] = useState(initial)
  const [result,setResult] = useState("")
  return (
    <ProjectTheme>
      <div><DSTagGroup label="标签" items={items} onRemove={ids=>{setItems(current=>current.filter(item=>!ids.includes(item.id)));setResult("已移除标签")}}/>{items.length<initial.length&&<DSButton variant="secondary" disabled={false} onClick={()=>{setItems(initial);setResult("")}}>恢复标签</DSButton>}{result&&<p role="status">{result}</p>}</div>
    </ProjectTheme>
  )
}

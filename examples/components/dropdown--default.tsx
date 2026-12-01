import { useState } from "react"
import { ProjectTheme, DSDropdown } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"message":""})
  return (
    <ProjectTheme>
      <div>{<DSDropdown label={"资料操作"} items={[{"id":"draft","label":"草稿"},{"id":"published","label":"已发布","disabled":false}]} onAction={(value) => setModel(current => ({...current,"message":value}))}></DSDropdown>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

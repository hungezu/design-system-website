import { useState } from "react"
import { ProjectTheme, DSPopconfirm } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"message":""})
  return (
    <ProjectTheme>
      <div>{<DSPopconfirm label={"确认操作"} tone={"default"} description={"是否应用当前设置？"} onConfirm={() => setModel(current => ({...current,"message":"操作已确认"}))}></DSPopconfirm>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSTransfer } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"selection":["reports"] as string[]})
  return (
    <ProjectTheme>
      <DSTransfer label={"选择资源"} items={[{"id":"policy","label":"政策资料"},{"id":"reports","label":"年度报告"},{"id":"directory","label":"专家名录"},{"id":"locked","label":"受限资料","disabled":true}]} targetKeys={model.selection} onChange={(value) => setModel(current => ({...current,"selection":value}))} disabled={false} titles={["可选资源","已选资源"]}></DSTransfer>
    </ProjectTheme>
  )
}

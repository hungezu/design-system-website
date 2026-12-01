import { useState } from "react"
import { ProjectTheme, DSSegmented } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [view,setView] = useState("all")
  return (
    <ProjectTheme>
      <><DSSegmented label="结果范围" value={view} onChange={setView} size="md" options={[{"value":"all","label":"全部"},{"value":"mine","label":"分配给我并等待进一步复核的任务"},{"value":"archived","label":"已归档","disabled":true}]} /><output>{view === "all" ? "显示全部 12 项" : "显示待我复核的 3 项"}</output></>
    </ProjectTheme>
  )
}

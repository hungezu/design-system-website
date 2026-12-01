import { useState } from "react"
import { ProjectTheme, DSPromptSuggestion, DSInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState("")
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0}}><DSPromptSuggestion items={[{"id":"review","title":"检查页面设计","description":"从层级、间距与状态开始。"},{"id":"summary","title":"总结这份文档","description":"提取重点、风险与下一步。"}]} layout="chips" onSelect={setValue} disabled/><DSInput label="待发送问题" value={value} onChange={setValue} disabled/></div>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSPreviewTrigger, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("")
  const resourceHref = typeof window !== "undefined" && window.location.hash.startsWith("#/") ? "#/templates/template-detail" : "/templates/template-detail"
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)"}}><DSPreviewTrigger label="资料核验规范" href={resourceHref} previewLabel="资料核验规范预览" delay={400} closeDelay={120} preview={<div style={{display:"grid",gap:"var(--spacing-8,8px)"}}><strong>资料核验规范</strong><p>项目：合成示例 · 版本 1.0.0</p><p>包含资料命名、校验和归档流程。</p><DSButton size="sm" onClick={()=>setMessage("已收藏资料核验规范")}>收藏资料</DSButton></div>}/><div><strong>资料摘要</strong><p>链接可直接打开资源详情；预览中的收藏操作只影响本地演示。</p></div>{message&&<p role="status">{message}</p>}</div>
    </ProjectTheme>
  )
}

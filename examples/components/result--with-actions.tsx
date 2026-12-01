import { useState } from "react"
import { ProjectTheme, DSResult, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [expanded,setExpanded] = useState(false)
  return (
    <ProjectTheme>
      <><DSResult status="success" title="资料已归档" description="本次归档包含 3 份规范文档。" actions={<DSButton variant="secondary" aria-expanded={expanded} aria-controls="archive-record" onClick={()=>setExpanded(!expanded)}>{expanded?"收起记录":"查看归档记录"}</DSButton>} /><p id="archive-record" hidden={!expanded}>已归档：表单规范、导航规范、主题映射。</p></>
    </ProjectTheme>
  )
}

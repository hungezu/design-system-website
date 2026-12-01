import { useState } from "react"
import { ProjectTheme, DSResult, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [expanded,setExpanded] = useState(false)
  return (
    <ProjectTheme>
      <><DSResult status="error" title="部分资料未归档" description="一份文档缺少负责人，可以查看该条记录。" actions={<DSButton variant="secondary" aria-expanded={expanded} aria-controls="archive-record" onClick={()=>setExpanded(!expanded)}>{expanded?"收起记录":"查看失败记录"}</DSButton>} /><p id="archive-record" hidden={!expanded}>键盘导航规范 · 缺少负责人</p></>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSNotification, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [open,setOpen] = useState(true)
  const [expanded,setExpanded] = useState(false)
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)"}}><DSButton onClick={()=>{setExpanded(false);setOpen(true)}}>显示通知</DSButton><DSNotification title="资料已准备就绪" tone="success" duration={0} open={open} onOpenChange={setOpen} action={<DSButton size="sm" variant="tertiary" onClick={()=>setExpanded(value=>!value)}>{expanded?"收起准备清单":"查看准备清单"}</DSButton>}>已准备同版设计资料。{expanded&&<ul aria-label="已准备资料"><li>主题变量.json</li><li>组件使用说明.md</li><li>场景调用示例.tsx</li></ul>}</DSNotification></div>
    </ProjectTheme>
  )
}

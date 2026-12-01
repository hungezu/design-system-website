import { useState } from "react"
import { ProjectTheme, DSAspectRatio, DSSurface, DSButton, DSDialog } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [count,setCount] = useState(0)
  const [open,setOpen] = useState(false)
  return (
    <ProjectTheme>
      <DSAspectRatio ratio={16/9} style={{maxWidth:400}}><DSSurface appearance="subtle" style={{display:"grid",alignContent:"center",justifyItems:"center",gap:"var(--spacing-8,8px)"}}><strong>16 ∶ 9 预览区域</strong><DSButton size="sm" onClick={()=>setOpen(true)}>查看预览说明</DSButton><DSDialog open={open} onOpenChange={setOpen} title="预览说明"><p>说明通过共享浮层显示，不被比例容器裁切。</p><DSButton onClick={()=>setOpen(false)}>关闭说明</DSButton></DSDialog><DSButton size="sm" onClick={()=>setCount(value=>value+1)}>刷新预览</DSButton><span role="status">已刷新 {count} 次</span></DSSurface></DSAspectRatio>
    </ProjectTheme>
  )
}

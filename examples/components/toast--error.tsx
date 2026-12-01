import { useState } from "react"
import { ProjectTheme, DSToast, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [open,setOpen] = useState(false)
  return (
    <ProjectTheme>
      <><DSButton disabled={false} onClick={()=>setOpen(true)}>显示通知</DSButton><DSToast open={open} onOpenChange={setOpen} tone={"error"} duration={5000} message={"保存失败，请稍后重试"}/></>
    </ProjectTheme>
  )
}

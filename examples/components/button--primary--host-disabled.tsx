import { useState } from "react"
import { ProjectTheme, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [submitted,setSubmitted] = useState(false)
  return (
    <ProjectTheme>
      <div style={{width:"100%",display:"flex",justifyContent:"center"}}><DSButton variant="primary" semantic="default" size="md" disabled aria-busy={undefined} onClick={()=>setSubmitted(true)}>{submitted?"确定 · 操作已触发":"确定"}</DSButton></div>
    </ProjectTheme>
  )
}

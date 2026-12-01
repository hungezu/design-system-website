import { useState } from "react"
import { ProjectTheme, DSVisuallyHidden, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [done,setDone] = useState(false)
  return (
    <ProjectTheme>
      <><DSButton onClick={()=>setDone(true)}>查看<DSVisuallyHidden>当前示例的复核结果</DSVisuallyHidden></DSButton><span role="status">{done?"当前示例已复核":""}</span></>
    </ProjectTheme>
  )
}

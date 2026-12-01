import { useState } from "react"
import { ProjectTheme, DSCloseButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [result,setResult] = useState("")
  return (
    <ProjectTheme>
      <><DSCloseButton disabled={false} onPress={()=>setResult("已关闭")}/><p role="status">{result}</p></>
    </ProjectTheme>
  )
}

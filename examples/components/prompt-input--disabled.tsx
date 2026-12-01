import { useState } from "react"
import { ProjectTheme, DSPromptInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState("")
  const [result,setResult] = useState("")
  return (
    <ProjectTheme>
      <><DSPromptInput value={value} onChange={setValue} layout="stacked" disabled onSubmit={prompt=>setResult("已提交本地示例："+prompt)} footer="Enter 发送，Shift+Enter 换行"/>{result&&<p role="status">{result}</p>}</>
    </ProjectTheme>
  )
}

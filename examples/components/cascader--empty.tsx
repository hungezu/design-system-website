import { useState } from "react"
import { ProjectTheme, DSCascader } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [path,setPath] = useState<string[]>([])
  return (
    <ProjectTheme>
      <div style={{inlineSize:"100%",maxInlineSize:640}}><DSCascader label="地区" options={[]} defaultValue={[]} onChange={setPath}/><output aria-live="polite">{path.length?`已选择 ${path.length} 级`:"尚未选择"}</output></div>
    </ProjectTheme>
  )
}

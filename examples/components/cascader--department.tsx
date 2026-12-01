import { useState } from "react"
import { ProjectTheme, DSCascader } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [path,setPath] = useState<string[]>([])
  return (
    <ProjectTheme>
      <div style={{inlineSize:"100%",maxInlineSize:640}}><DSCascader label="部门" options={[{"value":"product","label":"产品中心","children":[{"value":"design","label":"设计组"},{"value":"develop","label":"研发组"}]}]} defaultValue={[]} onChange={setPath}/><output aria-live="polite">{path.length?`已选择 ${path.length} 级`:"尚未选择"}</output></div>
    </ProjectTheme>
  )
}

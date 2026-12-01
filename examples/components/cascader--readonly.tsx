import { useState } from "react"
import { ProjectTheme, DSCascader } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [path,setPath] = useState<string[]>(["east","sh"])
  return (
    <ProjectTheme>
      <div style={{inlineSize:"100%",maxInlineSize:640}}><DSCascader label="地区" options={[{"value":"east","label":"华东","children":[{"value":"sh","label":"上海"},{"value":"hz","label":"杭州"}]},{"value":"north","label":"华北","children":[{"value":"bj","label":"北京"}]},{"value":"locked","label":"暂停分配","disabled":true,"children":[{"value":"archived","label":"已归档"}]}]} defaultValue={["east","sh"]} onChange={setPath} readOnly/><output aria-live="polite">{path.length?`已选择 ${path.length} 级`:"尚未选择"}</output></div>
    </ProjectTheme>
  )
}

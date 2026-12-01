import { useState } from "react"
import { ProjectTheme, DSMultiSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [value, setValue] = useState<string[]>([])
  return (
    <ProjectTheme>
      <><DSMultiSelect label={"资料分类"} value={value} options={[]} disabled={false} loading={false} readOnly={false} invalid={false} description={"可搜索并选择多个分类。"} onChange={setValue} /><output aria-live="polite">{value.length?`已选 ${value.length} 项`:"尚未选择"}</output></>
    </ProjectTheme>
  )
}

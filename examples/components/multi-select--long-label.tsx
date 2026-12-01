import { useState } from "react"
import { ProjectTheme, DSMultiSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [value, setValue] = useState<string[]>(["policy"])
  return (
    <ProjectTheme>
      <><DSMultiSelect label={"资料分类"} value={value} options={[{"value":"policy","label":"需要跨部门协作审核的政策资料与标准实施说明（包含较长中文名称）"},{"value":"report","label":"研究报告"},{"value":"service","label":"业务服务"},{"value":"locked","label":"暂不可分配","disabled":true}]} disabled={false} loading={false} readOnly={false} invalid={false} description={"可搜索并选择多个分类。"} onChange={setValue} /><output aria-live="polite">{value.length?`已选 ${value.length} 项`:"尚未选择"}</output></>
    </ProjectTheme>
  )
}

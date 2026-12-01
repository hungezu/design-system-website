import { useState } from "react"
import { ProjectTheme, DSForm, DSInput, DSButton, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [result, setResult] = useState("")
  return (
    <ProjectTheme>
      <><DSForm label={"示例表单"} loading disabled={false} success={result} onSubmit={() => setResult("校验成功")}><DSInput label={"名称"} name={"name"} required onChange={() => setResult("")} /><DSButton type={"submit"}>验证表单</DSButton></DSForm><DSLoading label="正在提交表单" /></>
    </ProjectTheme>
  )
}

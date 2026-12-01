import { useState } from "react"
import { ProjectTheme, DSTokenField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [submitted, setSubmitted] = useState(false)
  return (
    <ProjectTheme>
      <><DSTokenField label={"协作成员"} defaultTokens={[{"id":"design","label":"设计"},{"id":"develop","label":"开发"}]} defaultText={"请继续\n补充验收条件"} allowsNewlines isDisabled={false} isReadOnly={false} onSubmit={() => setSubmitted(true)} />{submitted && <p role="status">已提交结构化输入</p>}</>
    </ProjectTheme>
  )
}

import { useState } from "react"
import { ProjectTheme, DSResult, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [withdrawn,setWithdrawn] = useState(false)
  return (
    <ProjectTheme>
      <DSResult status={withdrawn?"info":"pending"} title={withdrawn?"已撤回校对申请":"正在等待校对"} description={withdrawn?"当前版本仍保留为草稿。":"申请已提交，校对完成后可以归档。"} actions={!withdrawn&&<DSButton variant="secondary" onClick={()=>setWithdrawn(true)}>撤回申请</DSButton>} />
    </ProjectTheme>
  )
}

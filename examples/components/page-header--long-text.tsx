import { useState } from "react"
import { ProjectTheme, DSPageHeader, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [review,setReview] = useState(false)
  const [list,setList] = useState(false)
  return (
    <ProjectTheme>
      {list ? <DSPageHeader headingLevel={2} title="规范目录" actions={<DSButton variant="secondary" onClick={()=>setList(false)}>打开导航规范</DSButton>} /> : <DSPageHeader headingLevel={2} title="跨项目工作台的键盘导航、组件文案及多语言界面设计规范" description="适用于资料工作台、项目成员页面和审批列表中的导航操作。" meta={<><span>版本 1.2</span><span>{review?"待复核":"草稿"}</span></>} back={<DSButton variant="tertiary" size="sm" onClick={()=>setList(true)}>返回规范目录</DSButton>} actions={<DSButton variant="secondary" onClick={()=>setReview(!review)}>{review?"撤销复核标记":"标记为待复核"}</DSButton>} /> }
    </ProjectTheme>
  )
}

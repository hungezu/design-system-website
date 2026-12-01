import { useState } from "react"
import { ProjectTheme, DSGridList, DSAvatar, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [message,setMessage] = useState("")
  return (
    <ProjectTheme>
      <><DSGridList label="项目成员" items={[{"id":"lin","label":"林夏","description":"设计 · 维护组件规范"},{"id":"yu","label":"沈宇","description":"开发 · 集成业务页面"}].map(item=>({...item,leading:<DSAvatar name={item.label}/>,action:<DSButton size="sm" variant="tertiary" onClick={()=>setMessage("已查看 "+item.label)}>查看</DSButton>}))}/><p role="status">{message}</p></>
    </ProjectTheme>
  )
}

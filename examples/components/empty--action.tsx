import { useState } from "react"
import { ProjectTheme, DSEmpty, DSCard, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [done,setDone] = useState(false)
  return (
    <ProjectTheme>
      <>{done?<><DSCard title="示例资源">已创建一条本地示例。</DSCard><DSButton variant="secondary" disabled={false} onClick={()=>setDone(false)}>重置为空状态</DSButton></>:<DSEmpty title={"暂无资源"} description={"添加资源后在此展示。"} action={<DSButton disabled={false} onClick={()=>setDone(true)}>新增资源</DSButton>}/>}</>
    </ProjectTheme>
  )
}

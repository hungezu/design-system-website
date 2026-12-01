import { useState } from "react"
import {useRef, useId} from "react"
import { ProjectTheme, DSStickyTool } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const scroll = useRef<HTMLDivElement>(null)
  const prefix = useId()
  const [message, setMessage] = useState("")
  const items = ["项目概述", "设计资源", "复核记录"].map((label, n) => ({id: prefix + n, label}))
  const sections = items.map((item, n) => <section key={item.id} id={item.id} style={{minHeight:88}}><h3>{item.label}</h3><p>{["查看本次设计工作涉及的范围。", "检查所用组件及主题规则。", "对照验收结果和待办事项。"][n]}</p></section>)
  return (
    <ProjectTheme>
      <div style={{maxWidth:560,width:"100%"}}>
        <div ref={scroll} tabIndex={0} role="region" aria-label="可滚动的项目说明" style={{overflow:"auto",maxHeight:154,padding:"var(--spacing-8)"}}>
          {sections}
        </div>
        <div style={{paddingBlockStart:"var(--spacing-8)"}}><DSStickyTool label="文档工具" actions={[{id:"top",label:"回到首节",onPress:()=>scroll.current?.scrollTo({top:0})},{id:"save",label:"标记已读",onPress:()=>setMessage("已标记为已读")}]} /></div>{message && <p role="status">{message}</p>}
      </div>
    </ProjectTheme>
  )
}

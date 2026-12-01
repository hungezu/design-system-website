import { useState } from "react"
import {useRef, useId} from "react"
import { ProjectTheme, DSAnchor } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const scroll = useRef<HTMLDivElement>(null)
  const prefix = useId()
  const [current, setCurrent] = useState(0)
  const items = ["项目概述", "设计资源", "复核记录"].map((label, n) => ({id: prefix + n, label}))
  const sections = items.map((item, n) => <section key={item.id} id={item.id} style={{minHeight:88}}><h3>{item.label}</h3><p>{["查看本次设计工作涉及的范围。", "检查所用组件及主题规则。", "对照验收结果和待办事项。"][n]}</p></section>)
  return (
    <ProjectTheme>
      <div style={{maxWidth:560,width:"100%"}}>
        <DSAnchor label="页面目录" items={items} currentId={items[current].id} onNavigate={id => setCurrent(items.findIndex(item => item.id === id))} />
        <div ref={scroll} tabIndex={0} role="region" aria-label="可滚动的项目说明" style={{overflow:"auto",maxHeight:154,padding:"var(--spacing-8)"}}>
          {sections}
        </div>
        
      </div>
    </ProjectTheme>
  )
}

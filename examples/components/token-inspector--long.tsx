import { useState } from "react"
import {useRef,useLayoutEffect} from "react"
import { ProjectTheme, DSTokenInspector } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const scope = useRef<HTMLDivElement>(null)
  const [reading,setReading] = useState({value:"",resolved:""})
  const token = "--project-document-reading-surface-text-primary"
  const alias = true
  useLayoutEffect(()=>{if(!scope.current)return;const style=getComputedStyle(scope.current),next={value:alias?"var(--text-primary)":style.getPropertyValue(token).trim(),resolved:style.color};setReading(previous=>previous.value===next.value&&previous.resolved===next.resolved?previous:next)})
  return (
    <ProjectTheme>
      <div ref={scope} style={{...(alias?{[token]:"var(--text-primary)"}:{}),color:"var("+token+")"}}><DSTokenInspector label="正文颜色" token={token} source="示例引用当前主题" value={reading.value} resolvedValue={reading.resolved}/></div>
    </ProjectTheme>
  )
}

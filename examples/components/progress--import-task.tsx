import { useState } from "react"
import { ProjectTheme, DSProgressBar, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState(0)
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",width:"min(100%,360px)"}}><DSProgressBar label="导入核验记录" value={value} maxValue={5} valueLabel={value+" / 5 份"}/><DSButton size="sm" disabled={value===5} onClick={()=>setValue(current=>Math.min(5,current+1))}>{value===0?"开始本地导入":value===5?"导入完成":"处理下一份"}</DSButton><p role="status">{value===5?"5份合成资料已完成核验。":"等待处理剩余资料。"}</p></div>
    </ProjectTheme>
  )
}

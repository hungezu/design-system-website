import { useState } from "react"
import { ProjectTheme, DSMeter, DSSlider } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [value,setValue] = useState(72)
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-16,16px)",width:"min(100%,360px)"}}><DSMeter appearance="circle" label="资料空间使用量" minValue={0} maxValue={100} value={value} valueLabel={value+" / 100 GB"}/><DSSlider label="调整演示容量" minValue={0} maxValue={100} value={value} onChange={next=>setValue(Array.isArray(next)?next[0]:next)}/></div>
    </ProjectTheme>
  )
}

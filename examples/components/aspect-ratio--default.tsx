import { ProjectTheme, DSAspectRatio, DSSurface } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAspectRatio ratio={16/9} style={{maxWidth:400}}><DSSurface appearance="subtle" style={{display:"grid",alignContent:"center",justifyItems:"center",gap:"var(--spacing-8,8px)"}}><strong>16 ∶ 9 预览区域</strong><span>可承载媒体、图表或业务预览</span></DSSurface></DSAspectRatio>
    </ProjectTheme>
  )
}

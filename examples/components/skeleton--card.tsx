import { ProjectTheme, DSSkeleton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div role="status" aria-label="资源卡片加载中" style={{width:280,maxWidth:"100%",display:"grid",gap:"var(--spacing-12,12px)"}}>{[{"width":"100%","height":128,"minHeight":0},{"width":"72%","height":18,"minHeight":0},{"width":"100%","height":14,"minHeight":0},{"width":"64%","height":14,"minHeight":0}].map((style,index)=><DSSkeleton key={index} aria-hidden="true" style={style}/>)}</div>
    </ProjectTheme>
  )
}

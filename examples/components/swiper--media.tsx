import { ProjectTheme, DSSwiper } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSwiper label="设计工作步骤" slides={[{"id":"structure","label":"页面结构"},{"id":"theme","label":"项目主题"},{"id":"delivery","label":"交付检查"}].map((slide,index)=>({...slide,content:<figure style={{margin:0}}><svg viewBox="0 0 480 240" role="img" aria-label={slide.label} style={{display:"block",width:"100%",background:"var(--surface-secondary)",color:"var(--text-primary)"}}><rect x="32" y="24" width="416" height="192" rx="8" fill="var(--surface-primary)" stroke="var(--border-default)"/><rect x="48" y="40" width="96" height="160" rx="4" fill="var(--surface-subtle)"/><path d={"M168 76H"+(360-index*30)+"M168 108H"+(360-index*20)+"M168 140H"+(360-index*10)} stroke="currentColor" strokeWidth="8"/><circle cx={index*24+352} cy="176" r="12" fill="var(--brand-primary)"/></svg><figcaption>{slide.label} · 合成设计资料预览</figcaption></figure>}))}/>
    </ProjectTheme>
  )
}

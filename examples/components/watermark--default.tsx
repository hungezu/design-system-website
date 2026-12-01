import { ProjectTheme, DSWatermark } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSWatermark text={"内部草稿"}><p style={{padding:"var(--spacing-24)",minHeight:90}}>项目设计规范 · 预览稿</p></DSWatermark>
    </ProjectTheme>
  )
}

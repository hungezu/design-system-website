import { ProjectTheme, DSRadio, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",justifyItems:"start",gap:"var(--spacing-8,8px)",inlineSize:"fit-content",maxInlineSize:"100%"}}><DSRadio
        label="职责"
        appearance="button-outline"
        size="md"
        loading
        orientation="horizontal"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
      /><div style={{whiteSpace:"nowrap"}}><DSLoading size="sm" label="加载中"/></div></div>
    </ProjectTheme>
  )
}

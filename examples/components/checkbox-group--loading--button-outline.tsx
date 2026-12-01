import { ProjectTheme, DSCheckboxGroup, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",justifyItems:"start",gap:"var(--spacing-8,8px)",inlineSize:"fit-content",maxInlineSize:"100%"}}><DSCheckboxGroup
        appearance="button-outline"
        size="md"
        loading
        label="权限"
        options={[{"value":"design","label":"设计"},{"value":"develop","label":"开发"},{"value":"review","label":"审核","disabled":true}]}
        orientation="horizontal"
      /><div style={{whiteSpace:"nowrap"}}><DSLoading size="sm" label="加载中"/></div></div>
    </ProjectTheme>
  )
}

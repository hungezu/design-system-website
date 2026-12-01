import { ProjectTheme, DSCheckbox, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",justifyItems:"start",gap:"var(--spacing-8,8px)",inlineSize:"fit-content",maxInlineSize:"100%"}}><DSCheckbox
        label="接收通知"
        appearance="card"
        size="md"
        loading
        description="项目资料更新时通知我。"
      /><div style={{whiteSpace:"nowrap"}}><DSLoading size="sm" label="加载中"/></div></div>
    </ProjectTheme>
  )
}

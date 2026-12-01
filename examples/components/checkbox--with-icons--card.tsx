import { ProjectTheme, DSCheckbox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckbox
        label="接收通知"
        appearance="card"
        size="md"
        description="项目资料更新时通知我。"
        icon={<svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"><path d="M3 2h7l3 3v9H3Z M10 2v3h3"/></svg>}
      />
    </ProjectTheme>
  )
}

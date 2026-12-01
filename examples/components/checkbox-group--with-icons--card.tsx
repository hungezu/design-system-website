import { ProjectTheme, DSCheckboxGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckboxGroup
        appearance="card"
        size="md"
        label="权限"
        options={[{...{"value":"design","label":"设计","description":"维护设计规范与组件。"},icon:<svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"><path d="M3 2h7l3 3v9H3Z M10 2v3h3"/></svg>},{...{"value":"develop","label":"开发","description":"在项目中实现和集成组件。"},icon:<svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"><path d="M2 4h5l2 2h5v8H2Z"/></svg>},{...{"value":"review","label":"审核","disabled":true,"description":"当前不可分配此职责。"},icon:<svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"><path d="M8 2 13 4v4c0 3-5 6-5 6S3 11 3 8V4Z"/></svg>}]}
        orientation="horizontal"
        defaultValue={["design","develop"]}
      />
    </ProjectTheme>
  )
}

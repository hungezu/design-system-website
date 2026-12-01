import { ProjectTheme, DSCheckbox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckbox
        label="接收通知"
        appearance="card"
        size="md"
        disabled
        description="项目资料更新时通知我。"
        defaultChecked
      />
    </ProjectTheme>
  )
}

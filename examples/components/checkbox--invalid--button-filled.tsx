import { ProjectTheme, DSCheckbox } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckbox
        label="接收通知"
        appearance="button-filled"
        size="md"
        invalid
        errorMessage="请确认此选项"
      />
    </ProjectTheme>
  )
}

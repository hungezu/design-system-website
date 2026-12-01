import { ProjectTheme, DSButtonGroup, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSButtonGroup label={"操作"}><DSButton variant={"primary"} disabled>保存</DSButton><DSButton variant={"secondary"} disabled>取消</DSButton></DSButtonGroup>
    </ProjectTheme>
  )
}

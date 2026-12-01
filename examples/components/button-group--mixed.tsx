import { ProjectTheme, DSButtonGroup, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSButtonGroup label={"操作"}><DSButton variant={"primary"} disabled={false}>保存</DSButton><DSButton variant={"secondary"} disabled={false}>取消</DSButton><DSButton variant={"tertiary"} disabled={false}>预览</DSButton></DSButtonGroup>
    </ProjectTheme>
  )
}

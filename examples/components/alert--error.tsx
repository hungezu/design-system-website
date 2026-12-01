import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAlert title={"操作失败"} tone={"error"}>{"请检查输入后重试。"}</DSAlert>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAlert title={"请核对输入"} tone={"warning"}>{"部分内容需要确认。"}</DSAlert>
    </ProjectTheme>
  )
}

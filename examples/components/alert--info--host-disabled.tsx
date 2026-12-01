import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAlert title={"操作说明"} tone={"info"}>{"确认当前配置后继续。"}</DSAlert>
    </ProjectTheme>
  )
}

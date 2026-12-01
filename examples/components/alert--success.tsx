import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAlert title={"保存成功"} tone={"success"}>{"更改已保存。"}</DSAlert>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMessage title={"操作成功"} tone={"success"} compact={false}>更改已保存。</DSMessage>
    </ProjectTheme>
  )
}

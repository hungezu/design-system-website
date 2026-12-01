import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSAlert title="资料已更新" tone="info" appearance="outline">请刷新本地预览以使用当前版本；已有编辑内容仍然保留。</DSAlert>
    </ProjectTheme>
  )
}

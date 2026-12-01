import { ProjectTheme, DSSurface } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSurface appearance={"outline"} compact={false}>所有结果均来自当前查询，可返回资料目录查看。</DSSurface>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"grid","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSAlert title={"处理中"} tone={"info"} appearance={"outline"} compact={false}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSAlert>}</div>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSAlert } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"grid","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSAlert title={"处理中"} tone={"info"} appearance={"soft"} compact={false}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSAlert>}{<DSAlert title={"已完成"} tone={"success"} appearance={"soft"} compact={false}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSAlert>}{<DSAlert title={"待核对"} tone={"warning"} appearance={"soft"} compact={false}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSAlert>}{<DSAlert title={"处理失败"} tone={"error"} appearance={"soft"} compact={false}>{"所有结果均来自当前查询，可返回资料目录查看。"}</DSAlert>}</div>
    </ProjectTheme>
  )
}

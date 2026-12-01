import { ProjectTheme, DSMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-8)",minWidth:0}}><DSMessage title={"处理中"} tone={"info"} appearance={"soft"} compact={false}>所有结果均来自当前查询，可返回资料目录查看。</DSMessage><DSMessage title={"已完成"} tone={"success"} appearance={"soft"} compact={false}>所有结果均来自当前查询，可返回资料目录查看。</DSMessage><DSMessage title={"待核对"} tone={"warning"} appearance={"soft"} compact={false}>所有结果均来自当前查询，可返回资料目录查看。</DSMessage><DSMessage title={"处理失败"} tone={"error"} appearance={"soft"} compact={false}>所有结果均来自当前查询，可返回资料目录查看。</DSMessage></div>
    </ProjectTheme>
  )
}

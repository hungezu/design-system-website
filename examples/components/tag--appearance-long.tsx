import { ProjectTheme, DSTag } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSTag tone={"info"} appearance={"soft"} disabled={false} label={"处理中"}>{"跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。"}</DSTag>}</div>
    </ProjectTheme>
  )
}

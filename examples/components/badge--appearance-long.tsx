import { ProjectTheme, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSBadge tone={"info"} appearance={"soft"}>{"跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。"}</DSBadge>}</div>
    </ProjectTheme>
  )
}

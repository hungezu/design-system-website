import { ProjectTheme, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSBadge tone={"neutral"} appearance={"soft"}>{"待分类"}</DSBadge>}{<DSBadge tone={"info"} appearance={"soft"}>{"处理中"}</DSBadge>}{<DSBadge tone={"success"} appearance={"soft"}>{"已完成"}</DSBadge>}{<DSBadge tone={"warning"} appearance={"soft"}>{"待核对"}</DSBadge>}{<DSBadge tone={"error"} appearance={"soft"}>{"处理失败"}</DSBadge>}</div>
    </ProjectTheme>
  )
}

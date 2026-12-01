import { ProjectTheme, DSTag } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div style={{"display":"flex","flexWrap":"wrap","gap":"var(--spacing-8,8px)","minWidth":0}}>{<DSTag tone={"neutral"} appearance={"soft"} disabled={false} label={"待分类"}>{"待分类"}</DSTag>}{<DSTag tone={"info"} appearance={"soft"} disabled={false} label={"处理中"}>{"处理中"}</DSTag>}{<DSTag tone={"success"} appearance={"soft"} disabled={false} label={"已完成"}>{"已完成"}</DSTag>}{<DSTag tone={"warning"} appearance={"soft"} disabled={false} label={"待核对"}>{"待核对"}</DSTag>}{<DSTag tone={"error"} appearance={"soft"} disabled={false} label={"处理失败"}>{"处理失败"}</DSTag>}</div>
    </ProjectTheme>
  )
}

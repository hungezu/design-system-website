import { ProjectTheme, DSTypography } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <div>{<DSTypography as={"h3"}>{"组件排版"}</DSTypography>}{<DSTypography>{"使用统一的文字语义。"}</DSTypography>}{<DSTypography tone={"secondary"}>{"次级说明用于补充上下文。"}</DSTypography>}{<DSTypography copyText={"resource-policy-2026"}>{"resource-policy-2026"}</DSTypography>}</div>
    </ProjectTheme>
  )
}

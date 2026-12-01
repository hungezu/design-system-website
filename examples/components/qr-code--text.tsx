import { ProjectTheme, DSQRCode } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSQRCode label={"组件资料二维码"} value={"组件规范 · 审核通过"}/>
    </ProjectTheme>
  )
}

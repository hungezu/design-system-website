import { ProjectTheme, DSInputOTP } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInputOTP label={"验证码"} length={6} disabled={false} />
    </ProjectTheme>
  )
}

import { ProjectTheme, DSSteps } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSteps items={["填写","确认","完成"]} current={2}/>
    </ProjectTheme>
  )
}

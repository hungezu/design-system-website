import { ProjectTheme, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLoading label={"正在加载"} size={"md"}/>
    </ProjectTheme>
  )
}

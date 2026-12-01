import { ProjectTheme, DSSpinner } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSpinner label={"加载中"} size={"sm"}/>
    </ProjectTheme>
  )
}

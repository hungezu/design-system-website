import { ProjectTheme, DSEmpty } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSEmpty title={"暂无资源"} description={"添加资源后在此展示。"}/>
    </ProjectTheme>
  )
}

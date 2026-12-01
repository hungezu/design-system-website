import { ProjectTheme, DSImage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSImage src={"data:image/png;base64,AAAA"} alt={"设计平台标识"} width={88} height={88}/>
    </ProjectTheme>
  )
}

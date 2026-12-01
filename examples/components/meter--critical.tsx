import { ProjectTheme, DSMeter } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMeter label={"已用容量"} value={95}/>
    </ProjectTheme>
  )
}

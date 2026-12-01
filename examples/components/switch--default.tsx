import { ProjectTheme, DSSwitch } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSwitch label={"显示详细信息"} defaultChecked={false} loading={false} disabled={false} />
    </ProjectTheme>
  )
}

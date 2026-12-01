import { ProjectTheme, DSSwitch, DSLoading } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <><DSSwitch label={"显示详细信息"} defaultChecked={false} loading disabled={false} /><DSLoading label="正在读取开关状态" /></>
    </ProjectTheme>
  )
}

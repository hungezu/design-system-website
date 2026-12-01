import { ProjectTheme, DSDescriptions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSDescriptions label="资料信息" items={[{"label":"标识","value":"resource-policy-2026-annual-review"},{"label":"状态","value":"等待复核"},{"label":"负责人","value":"内容运营组"},{"label":"更新时间","value":"2026-11-26 14:30"}]} compact bordered={false}/>
    </ProjectTheme>
  )
}

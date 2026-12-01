import { ProjectTheme, DSInputGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInputGroup label={"金额"}><span>¥</span><input aria-label={"金额"} placeholder={"0.00"} disabled={false} /></DSInputGroup>
    </ProjectTheme>
  )
}

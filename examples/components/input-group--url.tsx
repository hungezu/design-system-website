import { ProjectTheme, DSInputGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSInputGroup label={"链接"}><span>https://</span><input aria-label={"域名"} placeholder={"example.com"} disabled={false} /></DSInputGroup>
    </ProjectTheme>
  )
}

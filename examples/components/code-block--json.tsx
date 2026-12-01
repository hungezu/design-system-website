import { ProjectTheme, DSCodeBlock } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCodeBlock language={"json"} code={"{\n  \"name\": \"示例组件\",\n  \"status\": \"ready\"\n}"}></DSCodeBlock>
    </ProjectTheme>
  )
}

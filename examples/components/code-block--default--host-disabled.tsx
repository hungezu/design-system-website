import { ProjectTheme, DSCodeBlock } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCodeBlock language={"typescript"} code={"const message: string = \"Hello\";\nconsole.log(message);"}></DSCodeBlock>
    </ProjectTheme>
  )
}

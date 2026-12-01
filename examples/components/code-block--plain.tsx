import { ProjectTheme, DSCodeBlock } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCodeBlock language={"plaintext"} code={"这是一段纯文本内容，复制后保持原样。"}></DSCodeBlock>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSMarkdown } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSMarkdown streaming={true} content={"正在整理 **关键结论\n\n```ts\nconst result ="}></DSMarkdown>
    </ProjectTheme>
  )
}

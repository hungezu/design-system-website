import { ProjectTheme, DSChatLoader } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSChatLoader variant={"skeleton"}></DSChatLoader>
    </ProjectTheme>
  )
}

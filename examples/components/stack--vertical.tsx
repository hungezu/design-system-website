import { ProjectTheme, DSStack, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSStack direction={"column"} align={"flex-start"}>{<DSBadge>{"设计"}</DSBadge>}{<DSBadge>{"开发"}</DSBadge>}</DSStack>
    </ProjectTheme>
  )
}

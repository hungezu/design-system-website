import { ProjectTheme, DSSpace, DSBadge } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSpace direction={"row"} gap={"32px"} align={"flex-start"}>{<DSBadge>{"设计"}</DSBadge>}{<DSBadge>{"开发"}</DSBadge>}</DSSpace>
    </ProjectTheme>
  )
}

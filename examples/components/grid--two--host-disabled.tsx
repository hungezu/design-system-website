import { ProjectTheme, DSGrid, DSCard } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSGrid columns={2}>{<DSCard>{"设计"}</DSCard>}{<DSCard>{"开发"}</DSCard>}</DSGrid>
    </ProjectTheme>
  )
}

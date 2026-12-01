import { ProjectTheme, DSGrid, DSCard } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSGrid columns={3}>{<DSCard>{"设计"}</DSCard>}{<DSCard>{"开发"}</DSCard>}{<DSCard>{"测试"}</DSCard>}</DSGrid>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSelect
        label="职责"
        placeholder="请选择"
        options={[]}
      />
    </ProjectTheme>
  )
}

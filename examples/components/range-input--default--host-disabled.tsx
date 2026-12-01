import { ProjectTheme, DSRangeInput } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSRangeInput label="处理量范围" unit="条" defaultValue={[10,40]} disabled/>
    </ProjectTheme>
  )
}

import { ProjectTheme, DSVirtualizer } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSVirtualizer label={"大型资源列表"} items={[]} rowSize={40} shouldObserveItemSize={false} height={200} selectionMode={"single"}></DSVirtualizer>
    </ProjectTheme>
  )
}

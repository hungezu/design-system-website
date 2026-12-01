import { ProjectTheme, DSStatistic } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSStatistic label={"已处理记录"} value={18342} unit={"条"} loading={false} format={{"useGrouping":false}}/>
    </ProjectTheme>
  )
}

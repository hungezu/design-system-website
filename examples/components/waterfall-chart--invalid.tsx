import { ProjectTheme, DSWaterfallChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSWaterfallChart
        title={"资源数量贡献"}
        state={"ready"}
        unit={"条"}
        data={[{"label":"期初","kind":"total","value":80},{"label":"新增","value":Number.NaN},{"label":"移出","value":-24},{"label":"无变化","value":0},{"label":"期末","kind":"total"}]}
      />
    </ProjectTheme>
  )
}

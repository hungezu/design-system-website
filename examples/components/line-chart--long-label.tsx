import { ProjectTheme, DSLineChart } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSLineChart data={[{"label":"第1阶段：跨部门资料归集与规范核验","primary":186,"secondary":80,"fill":"var(--chart-1)"},{"label":"第2阶段：跨部门资料归集与规范核验","primary":305,"secondary":200,"fill":"var(--chart-2)"},{"label":"第3阶段：跨部门资料归集与规范核验","primary":237,"secondary":120,"fill":"var(--chart-3)"},{"label":"第4阶段：跨部门资料归集与规范核验","primary":73,"secondary":190,"fill":"var(--chart-4)"},{"label":"第5阶段：跨部门资料归集与规范核验","primary":209,"secondary":130,"fill":"var(--chart-5)"}]} interpolation="linear" seriesLineStyles={{"secondary":"dashed"}} title="演示月份资源登记量" unit="项" />
    </ProjectTheme>
  )
}

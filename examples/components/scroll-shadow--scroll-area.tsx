import { ProjectTheme, DSScrollShadow, DSDescriptions } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSScrollShadow role="region" aria-label="资料变更记录" style={{height:160,maxHeight:160}}><DSDescriptions label="最近变更" items={Array.from({length:8},(_,index)=>({label:"第"+(index+1)+"次复核",value:"已核对组件状态、资料来源与版本记录。"}))}/></DSScrollShadow>
    </ProjectTheme>
  )
}
